import { useState } from 'react'
import { calculateBranch, calculateMath, demonstrateArray } from './calculations.js'
import './Lab01.css'

const numbers = [7, -2, 4, 1, -3, 8, 5, 2]
const array = demonstrateArray(numbers)

export default function Lab01() {
  const [branchResult, setBranchResult] = useState(null)
  const [mathResult, setMathResult] = useState(null)

  function submitBranch(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBranchResult(calculateBranch(Number(data.get('x')), Number(data.get('b')), Number(data.get('c'))))
  }

  function submitMath(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setMathResult(calculateMath(Number(data.get('x')), Number(data.get('a'))))
  }

  return (
    <article className="lab01">
      <h1>Лабораторная работа №1</h1>
      <p>Вариант 7</p>
      <section>
        <h2>1. Ветвление</h2>
        <p>y = bx² − cx³ при x ≤ 1 и cx³ − bx² при x &gt; 1.</p>
        <form onSubmit={submitBranch}>
          <label>x <input name="x" type="number" step="any" required /></label>
          <label>b <input name="b" type="number" step="any" required /></label>
          <label>c <input name="c" type="number" step="any" required /></label>
          <button>Рассчитать</button>
        </form>
        <output aria-live="polite">{branchResult !== null && `y = ${branchResult}`}</output>
      </section>
      <section>
        <h2>2. Методы Math</h2>
        <form onSubmit={submitMath}>
          <label>x <input name="x" type="number" step="any" required /></label>
          <label>
            a
            <select name="a">
              <option value="1">1 — |x|</option>
              <option value="2">2 — 2 в степени x</option>
              <option value="3">3 — cos(x), x в радианах</option>
            </select>
          </label>
          <button>Рассчитать</button>
        </form>
        <output aria-live="polite">{mathResult !== null && `y = ${mathResult}`}</output>
      </section>
      <section>
        <h2>3. Массив</h2>
        <dl>
          <dt>Исходный массив</dt><dd>{numbers.join(', ')}</dd>
          <dt>Сумма</dt><dd>{array.sum}</dd>
          <dt>Произведение</dt><dd>{array.product}</dd>
          <dt>По возрастанию</dt><dd>{array.sorted.join(', ')}</dd>
        </dl>
        <ol>
          {array.steps.map(([method, result]) => (
            <li key={method}><code>{method}</code> → [{result.join(', ')}]</li>
          ))}
        </ol>
      </section>
    </article>
  )
}
