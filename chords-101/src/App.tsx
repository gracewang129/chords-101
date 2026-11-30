
import './App.css'
import { BrowserRouter, NavLink, Routes, Route } from 'react-router-dom'
import ChordToSound from './pages/ChordToSound'
import SightRead from './pages/SightRead'

function Home() {
  return (
    <section>
      <ChordToSound />
    </section>
  )
}



function App() {
  return (
    <BrowserRouter>
      <nav className="navigation" aria-label="Main navigation">
        <NavLink
          className={({ isActive }) => isActive ? 'navigation-link active' : 'navigation-link'}
          to="/"
          end
        >
          Chords
        </NavLink>
        <NavLink
          className={({ isActive }) => isActive ? 'navigation-link active' : 'navigation-link'}
          to="/sight-read"
        >
          Sight Read
        </NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chord-to-sound" element={<ChordToSound />} />
        <Route path="/sight-read" element={<SightRead />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
