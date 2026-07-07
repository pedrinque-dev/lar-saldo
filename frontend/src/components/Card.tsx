import type { ReactNode } from 'react';
import '../styles/Card.css';

interface CardProps {
  titulo: string;
  valor: string;
  variante?: 'positivo' | 'negativo' | 'neutro';
  icone?: ReactNode;
}

export default function Card({ titulo, valor, variante = 'neutro', icone }: CardProps) {
  return (
    <div className={`card card--${variante}`}>
      {icone && <div className="card__icone">{icone}</div>}
      <div>
        <p className="card__titulo">{titulo}</p>
        <p className="card__valor">{valor}</p>
      </div>
    </div>
  );
}
