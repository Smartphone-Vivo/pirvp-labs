import { useLabData } from '../api.js'

export default function Lab11() {
  const { data, error, loading } = useLabData('/api/labs/11')

  return (
    <article className="lab">
      <h1>Лабораторная работа №11</h1>
      <p>Вариант 7</p>
      {loading && <p role="status">Загрузка…</p>}
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <section>
            <h2>1. Соседние положительные элементы</h2>
            {data.arrays.map(({ name, values, pairs }) => (
              <p key={name}>{name} = [{values.join(', ')}]. Пар: {pairs}.</p>
            ))}
          </section>
          <section>
            <h2>2. Подсчёт символов</h2>
            <table>
              <thead><tr><th>Массив</th><th>Значения</th><th>a</th><th>b</th><th>c</th></tr></thead>
              <tbody>
                {data.letters.map(([name, value, a, b, c]) => (
                  <tr key={name}><th scope="row">{name}</th><td>{[...value].join(', ')}</td><td>{a}</td><td>{b}</td><td>{c}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h2>3. Модули и функции</h2>
            <h3>Модули</h3>
            <ul>{data.modules.map((module) => <li key={module}>{module}</li>)}</ul>
            <h3>Функции со встроенным модулем</h3>
            <ul>{data.functions.map((fn) => <li key={fn}>{fn}</li>)}</ul>
          </section>
        </>
      )}
    </article>
  )
}
