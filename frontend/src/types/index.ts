export interface Pessoa {
  id: number;
  nome: string;
  idade: number;
}

export type NovaPessoa = Omit<Pessoa, 'id'>;

export type TipoTransacao = 'Receita' | 'Despesa';

export interface Transacao {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: number;
  pessoaNome: string;
}

export interface NovaTransacao {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: number;
}

export interface TotalPessoa {
  nome: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

export interface TotaisResponse {
  pessoas: TotalPessoa[];
  totalReceitas: number;
  totalDespesas: number;
  saldoLiquido: number;
}

export interface ApiErro {
  mensagem: string;
}
