import { useEffect, useState, type FormEvent } from 'react';
import Alert, { type AlertTipo } from '../components/Alert';
import { extrairMensagemErro, pessoasService } from '../services/api';
import type { Pessoa } from '../types';
import '../styles/Pessoas.css';

export default function Pessoas() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState<{ tipo: AlertTipo; mensagem: string } | null>(null);

  const carregarPessoas = async () => {
    try {
      const dados = await pessoasService.listar();
      setPessoas(dados);
    } catch (error) {
      setFeedback({ tipo: 'erro', mensagem: extrairMensagemErro(error) });
    }
  };

  useEffect(() => {
    carregarPessoas();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!nome.trim() || idade === '') {
      setFeedback({ tipo: 'erro', mensagem: 'Preencha o nome e a idade para continuar.' });
      return;
    }

    setCarregando(true);
    setFeedback(null);

    try {
      await pessoasService.criar({ nome: nome.trim(), idade: Number(idade) });
      setNome('');
      setIdade('');
      setFeedback({ tipo: 'sucesso', mensagem: 'Pessoa cadastrada com sucesso.' });
      await carregarPessoas();
    } catch (error) {
      setFeedback({ tipo: 'erro', mensagem: extrairMensagemErro(error) });
    } finally {
      setCarregando(false);
    }
  };

  const handleExcluir = async (pessoa: Pessoa) => {
    const confirmou = window.confirm(
      `Excluir ${pessoa.nome}? Todas as transações vinculadas também serão removidas.`
    );
    if (!confirmou) return;

    try {
      await pessoasService.excluir(pessoa.id);
      setFeedback({ tipo: 'sucesso', mensagem: `${pessoa.nome} foi excluído(a) com sucesso.` });
      await carregarPessoas();
    } catch (error) {
      setFeedback({ tipo: 'erro', mensagem: extrairMensagemErro(error) });
    }
  };

  return (
    <div className="pagina">
      <h1 className="pagina__titulo">Pessoas</h1>

      {feedback && (
        <Alert tipo={feedback.tipo} mensagem={feedback.mensagem} onFechar={() => setFeedback(null)} />
      )}

      <form className="formulario" onSubmit={handleSubmit}>
        <div className="formulario__campo">
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Pedro Almeida"
          />
        </div>

        <div className="formulario__campo formulario__campo--curto">
          <label htmlFor="idade">Idade</label>
          <input
            id="idade"
            type="number"
            min={0}
            value={idade}
            onChange={(e) => setIdade(e.target.value)}
            placeholder="Ex: 25"
          />
        </div>

        <button className="botao botao--primario" type="submit" disabled={carregando}>
          {carregando ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Idade</th>
              <th aria-label="Ações"></th>
            </tr>
          </thead>
          <tbody>
            {pessoas.length === 0 ? (
              <tr>
                <td colSpan={3} className="tabela__vazio">
                  Nenhuma pessoa cadastrada até o momento.
                </td>
              </tr>
            ) : (
              pessoas.map((pessoa) => (
                <tr key={pessoa.id}>
                  <td>{pessoa.nome}</td>
                  <td>{pessoa.idade}</td>
                  <td className="tabela__acoes">
                    <button className="botao botao--perigo" onClick={() => handleExcluir(pessoa)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
