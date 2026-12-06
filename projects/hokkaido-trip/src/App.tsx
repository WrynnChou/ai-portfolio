import { Routes, Route } from 'react-router'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Days from './pages/Days'
import ChecklistPage from './pages/ChecklistPage'
import TipsPage from './pages/TipsPage'
import BackupPage from './pages/BackupPage'
import BudgetPage from './pages/BudgetPage'
import Guides from './pages/Guides'
import Progress from './pages/Progress'
import Sos from './pages/Sos'
import Vlog from './pages/Vlog'
import Hotels from './pages/Hotels'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/days" element={<Days />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/checklist" element={<ChecklistPage />} />
        <Route path="/tips" element={<TipsPage />} />
        <Route path="/backup" element={<BackupPage />} />
        <Route path="/budget" element={<BudgetPage />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/sos" element={<Sos />} />
        <Route path="/vlog" element={<Vlog />} />
        <Route path="/hotels" element={<Hotels />} />
      </Routes>
    </>
  )
}
