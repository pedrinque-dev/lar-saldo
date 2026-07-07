import axios from 'axios';
import type {
  NovaPessoa,
  NovaTransacao,
  Pessoa,
  TotaisResponse,
  Transacao,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extrai uma mensagem de erro amigável da resposta da API,
 * cobrindo tanto erros de regra de negócio quanto de validação do ModelState.
 */
export function extrairMensagemErro(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (data?.mensagem) {
      return data.mensagem as string;
    }

    if (data?.errors) {
      const primeiraChave = Object.keys(data.errors)[0];
      return data.errors[primeiraChave]?.[0] ?? 'Ocorreu um erro na requisição.';
    }
  }

  return 'Não foi possível concluir a operação. Tente novamente.';
}

export const pessoasService = {
  listar: async (): Promise<Pessoa[]> => {
    const response = await api.get<Pessoa[]>('/pessoas');
    return response.data;
  },

  criar: async (pessoa: NovaPessoa): Promise<Pessoa> => {
    const response = await api.post<Pessoa>('/pessoas', pessoa);
    return response.data;
  },

  excluir: async (id: number): Promise<void> => {
    await api.delete(`/pessoas/${id}`);
  },
};

export const transacoesService = {
  listar: async (): Promise<Transacao[]> => {
    const response = await api.get<Transacao[]>('/transacoes');
    return response.data;
  },

  criar: async (transacao: NovaTransacao): Promise<Transacao> => {
    const response = await api.post<Transacao>('/transacoes', transacao);
    return response.data;
  },
};

export const totaisService = {
  obter: async (): Promise<TotaisResponse> => {
    const response = await api.get<TotaisResponse>('/totais');
    return response.data;
  },
};

export default api;
