import { useState } from 'react'
import Records from '../Records.jsx'

const fields = [
  { name: 'name', label: 'Название' },
  { name: 'capital', label: 'Столица' },
  { name: 'population', label: 'Численность населения', type: 'number' },
]

export default function Lab13() {
  const [mode, setMode] = useState('files')

  return (
    <article className="lab">
      <h1>Лабораторная работа №13</h1>
      <p>Вариант 7 · Государства и флаги</p>
      <div className="lab-controls" aria-label="Способ хранения" role="group">
        <button type="button" aria-pressed={mode === 'files'} onClick={() => setMode('files')}>Путь к файлу</button>
        <button type="button" aria-pressed={mode === 'bytes'} onClick={() => setMode('bytes')}>Байты в базе</button>
      </div>
      <Records key={mode} url={`/api/labs/13/${mode}`} fields={fields} file />
    </article>
  )
}
