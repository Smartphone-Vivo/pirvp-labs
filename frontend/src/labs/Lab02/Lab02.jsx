import { useState } from 'react'

function generateNumbers() {
  return Array.from({ length: 8 }, () => Number((Math.random() * 20 - 10).toFixed(2)))
}

function formatDate(date) {
  const pad = (number) => String(number).padStart(2, '0')
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const calendar = [pad(date.getMonth() + 1), pad(date.getDate()), date.getFullYear()].join('/')
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join('-')
  return `${calendar}, ${weekday}, ${time}`
}

export default function Lab02() {
  const [numbers, setNumbers] = useState(generateNumbers)
  const [date, setDate] = useState(() => new Date())
  const sum = numbers.filter((value) => value > 0).reduce((total, value) => total + value, 0)

  return (
    <article className="lab">
      <h1>Лабораторная работа №2</h1>
      <p>Вариант 7</p>
      <section>
        <h2>1. Случайные числа</h2>
        <button type="button" onClick={() => setNumbers(generateNumbers())}>Сгенерировать массив</button>
        <p>Y = [{numbers.map((value) => value.toFixed(2)).join(', ')}]</p>
        <p>Сумма положительных элементов: {sum.toFixed(2)}</p>
      </section>
      <section>
        <h2>2. Дата и время</h2>
        <p><time dateTime={date.toISOString()}>{formatDate(date)}</time></p>
        <button type="button" onClick={() => setDate(new Date())}>Обновить время</button>
      </section>
    </article>
  )
}
