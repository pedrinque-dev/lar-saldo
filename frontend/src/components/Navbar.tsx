import { NavLink } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'navbar__link navbar__link--active' : 'navbar__link';

  return (
    <header className="navbar">
      <div className="navbar__content">
        <div className="navbar__brand-container">
          <img 
            src="/icons/larsaldo-icon.svg" 
            alt="LarSaldo" 
            className="navbar__brand-icon"
          />
          <span className="navbar__brand">LarSaldo</span>
        </div>
        <nav className="navbar__links">
          <NavLink to="/" end className={linkClass}>
            Pessoas
          </NavLink>
          <NavLink to="/transacoes" className={linkClass}>
            Transações
          </NavLink>
          <NavLink to="/totais" className={linkClass}>
            Totais
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
