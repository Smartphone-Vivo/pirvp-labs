import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Sidebar from './components/Sidebar.jsx'
import Lab01 from './labs/Lab01/Lab01.jsx'
import Lab02 from './labs/Lab02/Lab02.jsx'
import Lab03 from './labs/Lab03/Lab03.jsx'
import Lab08 from './labs/Lab08/Lab08.jsx'
import Lab09 from './labs/Lab09/Lab09.jsx'
import Lab10 from './labs/Lab10/Lab10.jsx'
import Lab11 from './labs/Lab11/Lab11.jsx'
import Lab12 from './labs/Lab12/Lab12.jsx'
import Lab13 from './labs/Lab13/Lab13.jsx'
import TemplateLab from './labs/TemplateLab.jsx'
import './App.css'

const labs = Array.from({ length: 13 }, (_, index) => index + 1)
const labPages = {
  1: <Lab01 />,
  2: <Lab02 />,
  3: <Lab03 />,
  4: <TemplateLab number={4} files={['example1', 'example2']} />,
  5: <TemplateLab number={5} files={['z1', 'z2']} />,
  6: <TemplateLab number={6} files={['z1', 'z2']} />,
  7: <TemplateLab number={7} files={['z1', 'z2']} />,
  8: <Lab08 />,
  9: <Lab09 />,
  10: <Lab10 />,
  11: <Lab11 />,
  12: <Lab12 />,
  13: <Lab13 />,
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <Sidebar labs={labs} />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/labs/1" replace />} />
            {labs.map((lab) => (
              <Route
                key={lab}
                path={`/labs/${lab}`}
                element={labPages[lab] ?? <h1>Лабораторная работа №{lab}</h1>}
              />
            ))}
            <Route path="*" element={<h1>Страница не найдена</h1>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
