import { useState } from 'react'
import { useLabData } from '../api.js'

export default function Lab09() {
  const [query, setQuery] = useState({ x: '1', run: 0 })
  const { data, error, loading } = useLabData(`/api/labs/9?${new URLSearchParams(query)}`)

  function calculate(event) {
    event.preventDefault()
    const x = new FormData(event.currentTarget).get('x')
    setQuery((previous) => ({ x, run: previous.run + 1 }))
  }

  return (
    <article className="lab">
      <h1>Лабораторная работа №9</h1>
      <p>Вариант 7{data && ` · Сервер: ${data.server}`}</p>
      <section>
        <h2>1. Формула со случайным a</h2>
        <form className="lab-controls" onSubmit={calculate}>
          <label>x (радианы для sin и cos) <input name="x" type="number" step="any" defaultValue="1" required /></label>
          <button disabled={loading}>Рассчитать и сгенерировать данные</button>
        </form>
        {loading && <p role="status">Вычисляем…</p>}
        {error && <p role="alert">{error}</p>}
        {data && <p>x = {data.x}, a = {data.a}, y = {data.formula} = {data.result}</p>}
      </section>
      {data && (
        <>
          <section>
            <h2>2. Одномерный массив</h2>
            <p>Исходный: [{data.numbers.join(', ')}]</p>
            <p>Сумма: {data.sum}. Произведение: {data.product}. Минимум: {data.min}. Максимум: {data.max}.</p>
            <p>По возрастанию: [{data.ascending.join(', ')}]</p>
            <p>По убыванию: [{data.descending.join(', ')}]</p>
            <p>Перемешанный: [{data.shuffled.join(', ')}]</p>
          </section>
          <section>
            <h2>3. Матрица 3 × 4</h2>
            <table><tbody>
              {data.matrix.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j}>{value}</td>)}</tr>)}
            </tbody></table>
            <ul>
              {data.minima.map(({ column, row, value }) => (
                <li key={column}>Столбец {column}: минимум {value}, строка {row}</li>
              ))}
            </ul>
          </section>
        </>
      )}
    </article>
  )
}
