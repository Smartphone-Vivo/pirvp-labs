import { useState } from 'react'

export default function TemplateLab({ number, files }) {
  const [task, setTask] = useState(0)

  return (
    <article>
      <h1>Лабораторная работа №{number}</h1>
      <p className="lab-controls">
        {files.map((file, index) => (
          <button key={file} type="button" aria-pressed={index === task} onClick={() => setTask(index)}>
            Задание {index + 1}
          </button>
        ))}
      </p>
      <iframe
        className="lab-frame"
        src={`${import.meta.env.BASE_URL}src/labs/Lab0${number}/${files[task]}.html`}
        title={`Лабораторная ${number}, задание ${task + 1}`}
      />
    </article>
  )
}
