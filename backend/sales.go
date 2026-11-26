package main

import (
	"net/http"
	"strings"
	"time"
)

type sale struct {
	ID      int64  `json:"id"`
	Number  string `json:"number"`
	Brand   string `json:"brand"`
	Date    string `json:"date"`
	Manager string `json:"manager"`
}

type scanner interface {
	Scan(...any) error
}

const saleColumns = "id, number, brand, to_char(sold_on, 'YYYY-MM-DD'), manager"

func scanSale(row scanner) (sale, error) {
	var entry sale
	err := row.Scan(&entry.ID, &entry.Number, &entry.Brand, &entry.Date, &entry.Manager)
	return entry, err
}

func (a app) listSales(w http.ResponseWriter, r *http.Request) {
	rows, err := a.sales.QueryContext(r.Context(), "SELECT "+saleColumns+" FROM sales ORDER BY id")
	if err != nil {
		databaseError(w, err)
		return
	}
	defer rows.Close()
	entries := make([]sale, 0)
	for rows.Next() {
		entry, err := scanSale(rows)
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

func (a app) getSale(w http.ResponseWriter, r *http.Request) {
	id, ok := recordID(w, r)
	if !ok {
		return
	}
	entry, err := scanSale(a.sales.QueryRowContext(r.Context(), "SELECT "+saleColumns+" FROM sales WHERE id = $1", id))
	if err != nil {
		databaseError(w, err)
		return
	}
	jsonResponse(w, http.StatusOK, entry)
}

func (a app) addSale(w http.ResponseWriter, r *http.Request) {
	var entry sale
	if !readJSON(w, r, &entry) {
		return
	}
	entry.Number = strings.TrimSpace(entry.Number)
	entry.Brand = strings.TrimSpace(entry.Brand)
	entry.Manager = strings.TrimSpace(entry.Manager)
	_, dateErr := time.Parse("2006-01-02", entry.Date)
	if dateErr != nil || !validText(entry.Number, entry.Brand, entry.Manager) {
		problem(w, http.StatusBadRequest, "Заполните номер, марку, дату и ФИО менеджера.")
		return
	}
	err := a.sales.QueryRowContext(r.Context(),
		"INSERT INTO sales (number, brand, sold_on, manager) VALUES ($1, $2, $3::text::date, $4) RETURNING id",
		entry.Number, entry.Brand, entry.Date, entry.Manager).Scan(&entry.ID)
	if err != nil {
		databaseError(w, err)
		return
	}
	jsonResponse(w, http.StatusCreated, entry)
}

func (a app) deleteSale(w http.ResponseWriter, r *http.Request) {
	id, ok := recordID(w, r)
	if !ok {
		return
	}
	err := a.sales.QueryRowContext(r.Context(), "DELETE FROM sales WHERE id = $1 RETURNING id", id).Scan(&id)
	if err != nil {
		databaseError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func validText(values ...string) bool {
	for _, value := range values {
		if value == "" || len([]rune(value)) > 150 || strings.ContainsRune(value, 0) {
			return false
		}
	}
	return true
}
