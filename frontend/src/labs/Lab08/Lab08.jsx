import { useState } from 'react'
import Patient from './Patient.js'

const actions = {
  add: 'Добавление',
  list: 'Просмотр',
  find: 'Поиск',
  remove: 'Удаление',
}

function PatientTable({ patients }) {
  if (!patients.length) return <p>Записей пока нет.</p>

  return (
    <table>
      <thead>
        <tr><th>Номер</th><th>ФИО</th><th>Диагноз</th><th>Палата</th></tr>
      </thead>
      <tbody>
        {patients.map((patient) => (
          <tr key={patient.number}>
            <td>{patient.number}</td><td>{patient.name}</td><td>{patient.diagnosis}</td><td>{patient.ward}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Lab08() {
  const [patients, setPatients] = useState([])
  const [action, setAction] = useState('add')
  const [found, setFound] = useState(null)
  const [message, setMessage] = useState('')

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const number = Number(data.get('number'))
    const patient = patients.find((entry) => entry.number === number)
    setFound(null)

    if (action === 'add') {
      const name = data.get('name').trim()
      const diagnosis = data.get('diagnosis').trim()
      if (!name || !diagnosis) {
        setMessage('Заполните ФИО и диагноз.')
      } else if (patient) {
        setMessage('Пациент с таким номером уже есть.')
      } else {
        setPatients([...patients, new Patient(number, name, diagnosis, Number(data.get('ward')))])
        setMessage('Пациент добавлен.')
        form.reset()
      }
    } else if (!patient) {
      setMessage('Пациент не найден.')
    } else if (action === 'find') {
      setFound(patient)
      setMessage('')
    } else {
      setPatients(patients.filter((entry) => entry.number !== number))
      setMessage('Пациент удалён.')
      form.reset()
    }
  }

  return (
    <article className="lab">
      <h1>Лабораторная работа №8</h1>
      <p>Вариант 7 · Пациенты больницы</p>
      <label>
        Действие{' '}
        <select value={action} onChange={(event) => {
          setAction(event.target.value)
          setMessage('')
          setFound(null)
        }}>
          {Object.entries(actions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <section>
        {action === 'list' ? <PatientTable patients={patients} /> : (
          <form key={action} className="lab-controls" onSubmit={submit}>
            <label>Номер пациента <input name="number" type="number" min="1" max={Number.MAX_SAFE_INTEGER} required /></label>
            {action === 'add' && (
              <>
                <label>ФИО <input name="name" required /></label>
                <label>Диагноз <input name="diagnosis" required /></label>
                <label>Номер палаты <input name="ward" type="number" min="1" max={Number.MAX_SAFE_INTEGER} required /></label>
              </>
            )}
            <button>{action === 'add' ? 'Добавить' : action === 'find' ? 'Найти' : 'Удалить'}</button>
          </form>
        )}
        {message && <p role="status">{message}</p>}
        {found && <PatientTable patients={[found]} />}
      </section>
    </article>
  )
}
