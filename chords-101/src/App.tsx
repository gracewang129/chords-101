
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ChordToSound from './pages/ChordToSound'

function Home() {
  return (
    <>
    
        <section>
          <ChordToSound />
        </section>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chord-to-sound" element={<ChordToSound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
