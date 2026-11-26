import Records from '../Records.jsx'

const fields = [
  { name: 'number', label: 'Номер автомобиля' },
  { name: 'brand', label: 'Марка' },
  { name: 'date', label: 'Дата продажи', type: 'date' },
  { name: 'manager', label: 'ФИО менеджера' },
]

export default function Lab12() {
  return (
    <article className="lab">
      <h1>Лабораторная работа №12</h1>
      <p>Вариант 7 · Продажи автомобилей</p>
      <Records url="/api/labs/12" fields={fields} />
    </article>
  )
}
