import '../styles/Alert.css';

export type AlertTipo = 'sucesso' | 'erro' | 'aviso';

interface AlertProps {
  tipo: AlertTipo;
  mensagem: string;
  onFechar?: () => void;
}

export default function Alert({ tipo, mensagem, onFechar }: AlertProps) {
  return (
    <div className={`alert alert--${tipo}`} role="alert">
      <span>{mensagem}</span>
      {onFechar && (
        <button className="alert__fechar" onClick={onFechar} aria-label="Fechar">
          ×
        </button>
      )}
    </div>
  );
}
