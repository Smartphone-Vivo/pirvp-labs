package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type app struct {
	sales *sql.DB
	files *sql.DB
	flags *sql.DB
}

func openDB(key string) *sql.DB {
	dsn := os.Getenv(key)
	if dsn == "" {
		log.Fatalf("%s is required", key)
	}
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatalf("configure %s: %v", key, err)
	}
	if err = db.Ping(); err != nil {
		log.Fatalf("connect %s: %v", key, err)
	}
	return db
}

func main() {
	a := app{openDB("DATABASE_URL"), openDB("FLAGS_FILES_URL"), openDB("FLAGS_BYTES_URL")}
	defer a.sales.Close()
	defer a.files.Close()
	defer a.flags.Close()

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/labs/9", lab09)
	mux.HandleFunc("GET /api/labs/10", lab10)
	mux.HandleFunc("GET /api/labs/11", lab11)
	mux.HandleFunc("GET /api/labs/12", a.listSales)
	mux.HandleFunc("POST /api/labs/12", a.addSale)
	mux.HandleFunc("GET /api/labs/12/{id}", a.getSale)
	mux.HandleFunc("DELETE /api/labs/12/{id}", a.deleteSale)
	mux.HandleFunc("GET /api/labs/13/{mode}", a.listCountries)
	mux.HandleFunc("POST /api/labs/13/{mode}", a.addCountry)
	mux.HandleFunc("GET /api/labs/13/{mode}/{id}", a.getCountry)
	mux.HandleFunc("DELETE /api/labs/13/{mode}/{id}", a.deleteCountry)
	mux.HandleFunc("GET /api/labs/13/{mode}/{id}/flag", a.getFlag)

	server := &http.Server{
		Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout: 15 * time.Second, WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second,
	}
	log.Print("PIRVP API listening on :8080")
	log.Print(server.ListenAndServe())
}

func jsonResponse(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Print(err)
	}
}

func problem(w http.ResponseWriter, status int, message string) {
	jsonResponse(w, status, map[string]string{"error": message})
}

func databaseError(w http.ResponseWriter, err error) {
	if errors.Is(err, sql.ErrNoRows) {
		problem(w, http.StatusNotFound, "Запись не найдена.")
		return
	}
	log.Print(err)
	problem(w, http.StatusInternalServerError, "Ошибка базы данных.")
}

func recordID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id < 1 {
		problem(w, http.StatusBadRequest, "Некорректный ID.")
		return 0, false
	}
	return id, true
}

func readJSON(w http.ResponseWriter, r *http.Request, value any) bool {
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16<<10))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(value); err != nil || decoder.Decode(new(any)) != io.EOF {
		problem(w, http.StatusBadRequest, "Некорректное тело запроса.")
		return false
	}
	return true
}
