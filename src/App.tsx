import { Routes, Route, Navigate } from 'react-router-dom'
import { MasterPage } from './pages/MasterPage'
import { StrongPage } from './pages/StrongPage'
import { EventuallyPage } from './pages/EventuallyPage'
import { WeakPage } from './pages/WeakPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/master" replace />} />
      <Route path="/master" element={<MasterPage />} />
      <Route path="/strong" element={<StrongPage />} />
      <Route path="/eventually" element={<EventuallyPage />} />
      <Route path="/weak" element={<WeakPage />} />
    </Routes>

  )
}

export default App
