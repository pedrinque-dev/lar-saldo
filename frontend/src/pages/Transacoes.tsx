import { useEffect, useState, type FormEvent } from 'react';
import Alert, { type AlertTipo } from '../components/Alert';
import { extrairMensagemErro, pessoasService, transacoesService } from '../services/api';
import { formatarMoeda } from '../services/format';
import type { Pessoa, Transacao, TipoTransacao } from '../types';
import '../styles/Transacoes.css';

export default function Transacoes() {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);

  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<TipoTransacao>('Despesa');
  const [pessoaId, setPessoaId] = useState('');

  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState<{ tipo: AlertTipo; mensagem: string } | null>(null);

  const carregarDados = async () => {
    try {
      const [dadosTransacoes, dadosPessoas] = await Promise.all([
        transacoesService.listar(),
        pessoasService.listar(),
      ]);
      setTransacoes(dadosTransacoes);
      setPessoas(dadosPessoas);
    } catch (error) {
      setFeedback({ tipo: 'erro', mensagem: extrairMensagemErro(error) });
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const limparFormulario = () => {
    setDescricao('');
    setValor('');
    setTipo('Despesa');
    setPessoaId('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!descricao.trim() || !valor || !pessoaId) {
      setFeedback({ tipo: 'erro', mensagem: 'Preencha todos os campos para cadastrar a transação.' });
      return;
    }

    if (Number(valor) <= 0) {
      setFeedback({ tipo: 'erro', mensagem: 'O valor deve ser maior que zero.' });
      return;
    }

    setCarregando(true);
    setFeedback(null);

    try {
      await transacoesService.criar({
        descricao: descricao.trim(),
        valor: Number(valor),
        tipo,
        pessoaId: Number(pessoaId),
      });

      limparFormulario();
      setFeedback({ tipo: 'sucesso', mensagem: 'Transação cadastrada com sucesso.' });
      await carregarDados(); // Atualiza automaticamente a listagem.
    } catch (error) {
      setFeedback({ tipo: 'erro', mensagem: extrairMensagemErro(error) });
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="pagina">
      <h1 className="pagina__titulo">Transações</h1>

      {feedback && (
        <Alert tipo={feedback.tipo} mensagem={feedback.mensagem} onFechar={() => setFeedback(null)} />
      )}

      <form className="formulario" onSubmit={handleSubmit}>
        <div className="formulario__campo">
          <label htmlFor="descricao">Descrição</label>
          <input
            id="descricao"
            type="text"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: Supermercado"
          />
        </div>

        <div className="formulario__campo formulario__campo--curto">
          <label htmlFor="valor">Valor (R$)</label>
          <input
            id="valor"
            type="number"
            min={0.01}
            step="0.01"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="Ex: 150.00"
          />
        </div>

        <div className="formulario__campo formulario__campo--curto">
          <label htmlFor="tipo">Tipo</label>
          <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoTransacao)}>
            <option value="Despesa">Despesa</option>
            <option value="Receita">Receita</option>
          </select>
        </div>

        <div className="formulario__campo formulario__campo--curto">
          <label htmlFor="pessoa">Pessoa</label>
          <select id="pessoa" value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
            <option value="">Selecione...</option>
            {pessoas.map((pessoa) => (
              <option key={pessoa.id} value={pessoa.id}>
                {pessoa.nome}
              </option>
            ))}
          </select>
        </div>

        <button className="botao botao--primario" type="submit" disabled={carregando}>
          {carregando ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Pessoa</th>
              <th>Tipo</th>
              <th className="tabela__valor-cabecalho">Valor</th>
            </tr>
          </thead>
          <tbody>
            {transacoes.length === 0 ? (
              <tr>
                <td colSpan={4} className="tabela__vazio">
                  Nenhuma transação cadastrada até o momento.
                </td>
              </tr>
            ) : (
              transacoes.map((transacao) => (
                <tr key={transacao.id}>
                  <td>{transacao.descricao}</td>
                  <td>{transacao.pessoaNome}</td>
                  <td>
                    <span className={`etiqueta etiqueta--${transacao.tipo.toLowerCase()}`}>
                      {transacao.tipo}
                    </span>
                  </td>
                  <td className={`tabela__valor tabela__valor--${transacao.tipo.toLowerCase()}`}>
                    {formatarMoeda(transacao.valor)}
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
