import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { NavSidebar } from './components/NavSidebar';
import { BitsPage } from './pages/BitsPage';
import { GatesPage } from './pages/GatesPage';
import { AddersPage } from './pages/AddersPage';
import { ALUPage } from './pages/ALUPage';
import { AdditionLabPage } from './pages/AdditionLabPage';
import { ChipAnatomyPage } from './pages/ChipAnatomyPage';
import { CpuGpuPage } from './pages/CpuGpuPage';
import { ProgramPage } from './pages/ProgramPage';
import { CodeJourneyPage } from './pages/CodeJourneyPage';

export default function App() {
  return (
    <BrowserRouter basename="/processor-viz">
      <div className="app-layout">
        <NavSidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/bits" replace />} />
            <Route path="/bits" element={<BitsPage />} />
            <Route path="/gates" element={<GatesPage />} />
            <Route path="/adders" element={<AddersPage />} />
            <Route path="/alu" element={<ALUPage />} />
            <Route path="/addition" element={<AdditionLabPage />} />
            <Route path="/chip" element={<ChipAnatomyPage />} />
            <Route path="/cpu-gpu" element={<CpuGpuPage />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/code-journey" element={<CodeJourneyPage />} />
            <Route path="*" element={<Navigate to="/bits" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
