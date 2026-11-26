import { NavLink } from 'react-router'

export default function Sidebar({ labs }) {
  return (
    <nav className="sidebar" aria-label="Лабораторные работы">
      {labs.map((lab) => (
        <NavLink key={lab} to={`/labs/${lab}`} end>
          Лаб {lab}
        </NavLink>
      ))}
    </nav>
  )
}
