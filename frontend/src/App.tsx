import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Pessoas from './pages/Pessoas';
import Transacoes from './pages/Transacoes';
import Totais from './pages/Totais';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Pessoas />} />
          <Route path="/transacoes" element={<Transacoes />} />
          <Route path="/totais" element={<Totais />} />
        </Routes>
      </main>
    </>
  );
}
