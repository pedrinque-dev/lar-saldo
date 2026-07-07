import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Card from '../components/Card';
import { extrairMensagemErro, totaisService } from '../services/api';
import { formatarMoeda } from '../services/format';
import type { TotaisResponse } from '../types';
import '../styles/Totais.css';

export default function Totais() {
  const [totais, setTotais] = useState<TotaisResponse | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const carregar = async () => {
      try {
        const dados = await totaisService.obter();
        setTotais(dados);
      } catch (error) {
        setErro(extrairMensagemErro(error));
      }
    };

    carregar();
  }, []);

  if (erro) {
    return (
      <div className="pagina">
        <h1 className="pagina__titulo">Totais</h1>
        <Alert tipo="erro" mensagem={erro} />
      </div>
    );
  }

  if (!totais) {
    return (
      <div className="pagina">
        <h1 className="pagina__titulo">Totais</h1>
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="pagina">
      <h1 className="pagina__titulo">Totais</h1>

      <div className="cards-grid">
        <Card titulo="Total de Receitas" valor={formatarMoeda(totais.totalReceitas)} variante="positivo" />
        <Card titulo="Total de Despesas" valor={formatarMoeda(totais.totalDespesas)} variante="negativo" />
        <Card
          titulo="Saldo Líquido"
          valor={formatarMoeda(totais.saldoLiquido)}
          variante={totais.saldoLiquido >= 0 ? 'positivo' : 'negativo'}
        />
      </div>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Pessoa</th>
              <th className="tabela__valor-cabecalho">Receitas</th>
              <th className="tabela__valor-cabecalho">Despesas</th>
              <th className="tabela__valor-cabecalho">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {totais.pessoas.length === 0 ? (
              <tr>
                <td colSpan={4} className="tabela__vazio">
                  Nenhuma pessoa cadastrada até o momento.
                </td>
              </tr>
            ) : (
              totais.pessoas.map((pessoa) => (
                <tr key={pessoa.nome}>
                  <td>{pessoa.nome}</td>
                  <td className="tabela__valor tabela__valor--receita">{formatarMoeda(pessoa.receitas)}</td>
                  <td className="tabela__valor tabela__valor--despesa">{formatarMoeda(pessoa.despesas)}</td>
                  <td
                    className={`tabela__valor ${
                      pessoa.saldo >= 0 ? 'tabela__valor--receita' : 'tabela__valor--despesa'
                    }`}
                  >
                    {formatarMoeda(pessoa.saldo)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {totais.pessoas.length > 0 && (
            <tfoot>
              <tr>
                <td>Total Geral</td>
                <td className="tabela__valor tabela__valor--receita">{formatarMoeda(totais.totalReceitas)}</td>
                <td className="tabela__valor tabela__valor--despesa">{formatarMoeda(totais.totalDespesas)}</td>
                <td
                  className={`tabela__valor ${
                    totais.saldoLiquido >= 0 ? 'tabela__valor--receita' : 'tabela__valor--despesa'
                  }`}
                >
                  {formatarMoeda(totais.saldoLiquido)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
