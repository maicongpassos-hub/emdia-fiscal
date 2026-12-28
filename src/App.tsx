import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { CaixaPage } from './pages/CaixaPage'
import { CalendarioPage } from './pages/CalendarioPage'
import { DiagnosticoPage } from './pages/DiagnosticoPage'
import { ConsultorPage } from './pages/ConsultorPage'
import { FerramentasPage } from './pages/FerramentasPage'
import { HomePage } from './pages/HomePage'
import { PlanosPage } from './pages/PlanosPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/diagnostico" element={<DiagnosticoPage />} />
        <Route path="/caixa" element={<CaixaPage />} />
        <Route path="/termometro" element={<Navigate to="/caixa" replace />} />
        <Route path="/calendario" element={<CalendarioPage />} />
        <Route path="/ferramentas" element={<FerramentasPage />} />
        <Route path="/consultor" element={<ConsultorPage />} />
        <Route path="/planos" element={<PlanosPage />} />
        <Route path="/duvidas" element={<Navigate to="/consultor" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
