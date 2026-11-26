package main

import (
	"bytes"
	"database/sql"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"log"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"
)

const uploadLimit = 5 << 20

const countryColumns = "id, name, capital, population, flag_name, mime, width, height, file_size"

type country struct {
	ID         int64  `json:"id"`
	Name       string `json:"name"`
	Capital    string `json:"capital"`
	Population int64  `json:"population"`
	FlagName   string `json:"flagName"`
	Mime       string `json:"mime"`
	Width      int    `json:"width"`
	Height     int    `json:"height"`
	Size       int    `json:"size"`
}

func scanCountry(row scanner) (country, error) {
	var c country
	err := row.Scan(&c.ID, &c.Name, &c.Capital, &c.Population, &c.FlagName, &c.Mime, &c.Width, &c.Height, &c.Size)
	return c, err
}

func (a app) countryDB(w http.ResponseWriter, r *http.Request) *sql.DB {
	switch r.PathValue("mode") {
	case "files":
		return a.files
	case "bytes":
		return a.flags
	default:
		problem(w, http.StatusNotFound, "Режим хранения не найден.")
		return nil
	}
}

func (a app) listCountries(w http.ResponseWriter, r *http.Request) {
	db := a.countryDB(w, r)
	if db == nil {
		return
	}
	rows, err := db.QueryContext(r.Context(), "SELECT "+countryColumns+" FROM countries ORDER BY id")
	if err != nil {
		databaseError(w, err)
		return
	}
	defer rows.Close()
	entries := make([]country, 0)
	for rows.Next() {
		entry, err := scanCountry(rows)
		if err != nil {
			databaseError(w, err)
			return
		}
		entries = append(entries, entry)
	}
	if err := rows.Err(); err != nil {
		databaseError(w, err)
		return
	}
	jsonResponse(w, http.StatusOK, entries)
}

func (a app) getCountry(w http.ResponseWriter, r *http.Request) {
	db := a.countryDB(w, r)
	if db == nil {
		return
	}
	id, ok := recordID(w, r)
	if !ok {
		return
	}
	entry, err := scanCountry(db.QueryRowContext(r.Context(), "SELECT "+countryColumns+" FROM countries WHERE id = $1", id))
	if err != nil {
		databaseError(w, err)
		return
	}
	jsonResponse(w, http.StatusOK, entry)
}

func (a app) addCountry(w http.ResponseWriter, r *http.Request) {
	db := a.countryDB(w, r)
	if db == nil {
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, uploadLimit+(64<<10))
	if err := r.ParseMultipartForm(uploadLimit); err != nil {
		problem(w, http.StatusBadRequest, "Не удалось прочитать форму. Максимальный размер флага — 5 МБ.")
		return
	}
	defer r.MultipartForm.RemoveAll()
	entry := country{Name: strings.TrimSpace(r.FormValue("name")), Capital: strings.TrimSpace(r.FormValue("capital"))}
	var err error
	entry.Population, err = strconv.ParseInt(strings.TrimSpace(r.FormValue("population")), 10, 64)
	if err != nil || entry.Population < 0 || entry.Population > 9_007_199_254_740_991 || !validText(entry.Name, entry.Capital) {
		problem(w, http.StatusBadRequest, "Введите название, столицу и целое неотрицательное население.")
		return
	}
	input, header, err := r.FormFile("flag")
	if err != nil {
		problem(w, http.StatusBadRequest, "Выберите файл флага.")
		return
	}
	defer input.Close()
	data, err := io.ReadAll(io.LimitReader(input, uploadLimit+1))
	if err != nil || len(data) > uploadLimit {
		problem(w, http.StatusBadRequest, "Не удалось прочитать флаг размером до 5 МБ.")
		return
	}
	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || cfg.Width < 1 || cfg.Height < 1 || cfg.Width > 10000 || cfg.Height > 10000 {
		problem(w, http.StatusBadRequest, "Флаг должен быть изображением PNG, JPEG или GIF до 10 000 пикселей по стороне.")
		return
	}
	entry.FlagName = path.Base(strings.ReplaceAll(header.Filename, "\\", "/"))
	if !validText(entry.FlagName) {
		problem(w, http.StatusBadRequest, "Некорректное имя файла.")
		return
	}
	entry.Mime, entry.Width, entry.Height, entry.Size = "image/"+format, cfg.Width, cfg.Height, len(data)

	var filePath *string
	var flagBytes []byte
	if r.PathValue("mode") == "files" {
		file, err := saveFlag(data)
		if err != nil {
			log.Print(err)
			problem(w, http.StatusInternalServerError, "Не удалось сохранить файл.")
			return
		}
		filePath = &file
	} else {
		flagBytes = data
	}
	err = db.QueryRowContext(r.Context(), `
		INSERT INTO countries (name, capital, population, flag_name, mime, width, height, file_size, file_path, flag_bytes)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
		entry.Name, entry.Capital, entry.Population, entry.FlagName, entry.Mime, entry.Width, entry.Height, entry.Size,
		filePath, flagBytes).Scan(&entry.ID)
	if err != nil {
		if filePath != nil {
			removeUpload(*filePath)
		}
		databaseError(w, err)
		return
	}
	jsonResponse(w, http.StatusCreated, entry)
}

func saveFlag(data []byte) (string, error) {
	file, err := os.CreateTemp("uploads", "flag-")
	if err != nil {
		return "", err
	}
	_, writeErr := file.Write(data)
	closeErr := file.Close()
	if writeErr != nil || closeErr != nil {
		removeUpload(filepath.ToSlash(file.Name()))
		if writeErr != nil {
			return "", writeErr
		}
		return "", closeErr
	}
	return filepath.ToSlash(file.Name()), nil
}

func removeUpload(filename string) {
	if !strings.HasPrefix(filename, "uploads/flag-") {
		return
	}
	if err := os.Remove(filename); err != nil && !os.IsNotExist(err) {
		log.Print(err)
	}
}

func (a app) deleteCountry(w http.ResponseWriter, r *http.Request) {
	db := a.countryDB(w, r)
	if db == nil {
		return
	}
	id, ok := recordID(w, r)
	if !ok {
		return
	}
	var filePath sql.NullString
	err := db.QueryRowContext(r.Context(), "DELETE FROM countries WHERE id = $1 RETURNING file_path", id).Scan(&filePath)
	if err != nil {
		databaseError(w, err)
		return
	}
	if filePath.Valid {
		removeUpload(filePath.String)
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a app) getFlag(w http.ResponseWriter, r *http.Request) {
	db := a.countryDB(w, r)
	if db == nil {
		return
	}
	id, ok := recordID(w, r)
	if !ok {
		return
	}
	var contentType string
	var filePath sql.NullString
	var data []byte
	err := db.QueryRowContext(r.Context(), "SELECT mime, file_path, flag_bytes FROM countries WHERE id = $1", id).
		Scan(&contentType, &filePath, &data)
	if err != nil {
		databaseError(w, err)
		return
	}
	if filePath.Valid {
		data, err = os.ReadFile(filePath.String)
		if err != nil {
			log.Print(err)
			problem(w, http.StatusNotFound, "Файл флага не найден.")
			return
		}
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("X-Content-Type-Options", "nosniff")
	if _, err := w.Write(data); err != nil {
		log.Print(err)
	}
}
