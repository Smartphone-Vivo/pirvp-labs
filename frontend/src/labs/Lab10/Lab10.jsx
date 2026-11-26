import { useState } from 'react'
import { useLabData } from '../api.js'

export default function Lab10() {
  const [refresh, setRefresh] = useState(0)
  const { data, error, loading } = useLabData(`/api/labs/10?refresh=${refresh}`)

  return (
    <article className="lab">
      <h1>Лабораторная работа №10</h1>
      <p>Вариант 7</p>
      {loading && <p role="status">Загрузка…</p>}
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <section>
            <h2>1. Данные тестового пользователя</h2>
            <table><tbody>
              {data.account.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}
            </tbody></table>
          </section>
          <section>
            <h2>2. Системы счисления</h2>
            <table className="base-conversions">
              <thead><tr><th>Десятичная</th><th>Двоичная</th><th>Шестнадцатеричная</th></tr></thead>
              <tbody>
                {data.numbers.map(([decimal, binary, hex]) => (
                  <tr key={decimal}><td>{decimal}</td><td>{binary}</td><td>{hex}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h2>3. Текущие дата и время</h2>
            <p>{data.date}</p>
          </section>
        </>
      )}
      <button type="button" disabled={loading} onClick={() => setRefresh(refresh + 1)}>Обновить время</button>
    </article>
  )
}
