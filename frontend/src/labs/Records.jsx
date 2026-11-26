import { useState } from 'react'
import { request, useLabData } from './api.js'

export default function Records({ url, fields, file = false }) {
  const [revision, setRevision] = useState(0)
  const [detail, setDetail] = useState(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const list = useLabData(`${url}?revision=${revision}`)
  const locked = pending || list.loading

  async function run(operation) {
    setError('')
    setPending(true)
    try {
      await operation()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    run(async () => {
      await request(url, file ? { method: 'POST', body: data } : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      form.reset()
      setRevision((value) => value + 1)
    })
  }

  function remove(id) {
    if (!window.confirm(`Удалить запись №${id}?`)) return
    run(async () => {
      await request(`${url}/${id}`, { method: 'DELETE' })
      setDetail((entry) => entry?.id === id ? null : entry)
      setRevision((value) => value + 1)
    })
  }

  return (
    <>
      <section>
        <h2>Список записей</h2>
        {list.loading && <p role="status">Загрузка…</p>}
        {(error || list.error) && <p role="alert">{error || list.error}</p>}
        {list.data?.length === 0 && <p>Записей пока нет.</p>}
        {list.data?.length > 0 && (
          <table>
            <thead>
              <tr><th>ID</th>{fields.map(({ name, label }) => <th key={name}>{label}</th>)}<th>Действия</th></tr>
            </thead>
            <tbody>
              {list.data.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.id}</td>
                  {fields.map(({ name }) => <td key={name}>{entry[name]}</td>)}
                  <td>
                    <button type="button" disabled={locked} onClick={() => run(async () => {
                      setDetail(await request(`${url}/${entry.id}`))
                    })}>Открыть</button>{' '}
                    <button type="button" disabled={locked} onClick={() => remove(entry.id)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {detail && (
        <section>
          <h2>Запись №{detail.id}</h2>
          <dl>
            {fields.map(({ name, label }) => (
              <div key={name}><dt>{label}</dt><dd>{detail[name]}</dd></div>
            ))}
          </dl>
          {file && (
            <figure>
              <img className="country-flag" src={`${url}/${detail.id}/flag`} alt={`Флаг: ${detail.name}`} />
              <figcaption>{detail.flagName} · {detail.width} × {detail.height} · {detail.size} байт</figcaption>
            </figure>
          )}
          <button type="button" onClick={() => setDetail(null)}>Закрыть карточку</button>
        </section>
      )}
      <section>
        <h2>Добавление записи</h2>
        <form className="lab-controls" onSubmit={add}>
          {fields.map(({ name, label, type = 'text' }) => (
            <label key={name}>{label}
              <input name={name} type={type} maxLength={type === 'text' ? 150 : undefined}
                min={type === 'number' ? 0 : undefined} required />
            </label>
          ))}
          {file && <label>Флаг <input type="file" name="flag" accept="image/png,image/jpeg,image/gif" required /></label>}
          <button disabled={locked}>Добавить</button>
        </form>
      </section>
    </>
  )
}
