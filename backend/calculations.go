package main

import (
	"fmt"
	"math"
	"math/rand/v2"
	"net/http"
	"runtime"
	"slices"
	"strconv"
	"time"
)

func lab09(w http.ResponseWriter, r *http.Request) {
	x := 1.0
	if r.URL.Query().Has("x") {
		var err error
		x, err = strconv.ParseFloat(r.URL.Query().Get("x"), 64)
		if err != nil || math.IsNaN(x) || math.IsInf(x, 0) || math.IsInf(math.Pow(x, 5), 0) {
			problem(w, http.StatusBadRequest, "Введите конечное число допустимого размера.")
			return
		}
	}
	a := 1 + rand.IntN(3)
	formula, result := lab09Formula(x, a)

	numbers := make([]int, 7+rand.IntN(4))
	sum, product := 0, int64(1)
	for i := range numbers {
		numbers[i] = rand.IntN(21) - 10
		sum += numbers[i]
		product *= int64(numbers[i])
	}
	ascending := slices.Clone(numbers)
	slices.Sort(ascending)
	descending := slices.Clone(ascending)
	slices.Reverse(descending)
	shuffled := slices.Clone(numbers)
	rand.Shuffle(len(shuffled), func(i, j int) { shuffled[i], shuffled[j] = shuffled[j], shuffled[i] })

	var matrix [3][4]int
	for row := range matrix {
		for column := range matrix[row] {
			matrix[row][column] = rand.IntN(21) - 10
		}
	}
	type minimum struct {
		Value  int `json:"value"`
		Row    int `json:"row"`
		Column int `json:"column"`
	}
	minima := make([]minimum, 0, 4)
	for column := range matrix[0] {
		rowOfMin := 0
		for row := 1; row < len(matrix); row++ {
			if matrix[row][column] < matrix[rowOfMin][column] {
				rowOfMin = row
			}
		}
		minima = append(minima, minimum{matrix[rowOfMin][column], rowOfMin + 1, column + 1})
	}
	jsonResponse(w, http.StatusOK, map[string]any{
		"server": runtime.Version() + " · " + runtime.GOOS + "/" + runtime.GOARCH,
		"x":      x, "a": a, "formula": formula, "result": result, "numbers": numbers,
		"sum": sum, "product": product, "min": ascending[0], "max": ascending[len(ascending)-1],
		"ascending": ascending, "descending": descending, "shuffled": shuffled, "matrix": matrix, "minima": minima,
	})
}

func lab09Formula(x float64, a int) (string, float64) {
	switch a {
	case 1:
		return "|cos(x)|", math.Abs(math.Cos(x))
	case 2:
		return "sin(x) + cos(x)", math.Sin(x) + math.Cos(x)
	default:
		return "x⁵", math.Pow(x, 5)
	}
}

func lab10(w http.ResponseWriter, _ *http.Request) {
	now := time.Now()
	date := fmt.Sprintf("%s, %dh %dm %ds", now.Format("02/01/2006, Mon"), now.Hour(), now.Minute(), now.Second())
	user := map[string]string{
		"Логин": "student_demo", "Пароль (пример)": "demo-password", "ID": "7",
		"Дата регистрации": "01.09.2025", "Группа": "ИВТ-231", "Последний вход": now.Format("02.01.2006 15:04:05"),
	}
	fields := []string{"Логин", "Пароль (пример)", "ID", "Дата регистрации", "Группа", "Последний вход"}
	account := make([][2]string, 0, len(fields))
	for _, field := range fields {
		account = append(account, [2]string{field, user[field]})
	}
	numbers := make([][3]string, 0, 10)
	for _, n := range []int64{0, 1, 2, 7, 10, 15, 16, 32, 127, 255} {
		numbers = append(numbers, [3]string{strconv.FormatInt(n, 10), strconv.FormatInt(n, 2), fmt.Sprintf("%X", n)})
	}
	jsonResponse(w, http.StatusOK, map[string]any{"account": account, "numbers": numbers, "date": date})
}

type module struct {
	Name    string `json:"name"`
	Purpose string `json:"purpose"`
	SizeKB  int    `json:"sizeKB"`
}

func (m module) description() string {
	return fmt.Sprintf("%s — %s (%d КБ)", m.Name, m.Purpose, m.SizeKB)
}

type function struct {
	module
	Name       string `json:"functionName"`
	Purpose    string `json:"functionPurpose"`
	ReturnType string `json:"returnType"`
}

func (f function) description() string {
	return fmt.Sprintf("%s · %s — %s → %s", f.module.description(), f.Name, f.Purpose, f.ReturnType)
}

func positivePairs(values []int) int {
	count := 0
	for i := 1; i < len(values); i++ {
		if values[i-1] > 0 && values[i] > 0 {
			count++
		}
	}
	return count
}

func countLetters(values string) (a, b, c int) {
	for _, letter := range values {
		switch letter {
		case 'a':
			a++
		case 'b':
			b++
		case 'c':
			c++
		}
	}
	return
}

func lab11(w http.ResponseWriter, _ *http.Request) {
	q := []int{1, 2, 3, -1, 4, 0, 6, 7, -8, 9, 1, 2, -3, 0, 1}
	p := []int{-2, 4, 6, 1, -1, 2, 0, 10, 3, 2, 1, -2}
	r, s := "aabccxdabcca", "acbxa"
	ra, rb, rc := countLetters(r)
	sa, sb, sc := countLetters(s)
	mathModule := module{"Математика", "Числовые операции", 12}
	textModule := module{"Текст", "Обработка строк", 8}
	add := function{mathModule, "Сложение", "Сумма двух чисел", "int"}
	length := function{textModule, "Длина", "Количество символов", "int"}
	jsonResponse(w, http.StatusOK, map[string]any{
		"arrays": []any{map[string]any{"name": "Q", "values": q, "pairs": positivePairs(q)},
			map[string]any{"name": "P", "values": p, "pairs": positivePairs(p)}},
		"letters":   [][]any{{"R", r, ra, rb, rc}, {"S", s, sa, sb, sc}},
		"modules":   []string{mathModule.description(), textModule.description()},
		"functions": []string{add.description(), length.description()},
	})
}
