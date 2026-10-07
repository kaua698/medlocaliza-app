import axios from 'axios';

import type { HistoryItem, User } from '@/types';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

type AuthResponse = { token: string; usuario: User };

export type NovaBusca = Omit<HistoryItem, 'id' | 'usuarioId' | 'timestamp'>;

// Liga/desliga o header "Authorization: Bearer <token>" em todas as requisições.
// Chamado no login, no cadastro, ao restaurar a sessão e no logout.
export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Registra uma função chamada quando a API responde 401 (token expirado ou inválido)
export function onUnauthorized(handler: () => void) {
  const id = api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) handler();
      return Promise.reject(error);
    },
  );
  return () => api.interceptors.response.eject(id);
}

// Mensagem amigável para mostrar na tela a partir de qualquer erro de requisição
export function getApiErrorMessage(err: unknown, fallback = 'Algo deu errado. Tente novamente.') {
  if (axios.isAxiosError(err)) {
    const serverMessage = (err.response?.data as { error?: string } | undefined)?.error;
    if (serverMessage) return serverMessage;
    if (!err.response) return 'Não foi possível conectar ao servidor. Verifique sua internet e se a API está rodando.';
  }
  return fallback;
}

export async function postCadastro(nome: string, email: string, senha: string) {
  const { data } = await api.post<AuthResponse>('/auth/cadastro', { nome, email, senha });
  return data;
}

export async function postLogin(email: string, senha: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, senha });
  return data;
}

// Salvar no histórico não deve atrapalhar a busca: se falhar, só registra no console
export async function postBusca(payload: NovaBusca): Promise<void> {
  try {
    await api.post('/buscas', payload);
  } catch (err) {
    console.warn('Não foi possível salvar a busca no histórico:', getApiErrorMessage(err));
  }
}

export async function getBuscas(): Promise<HistoryItem[]> {
  const { data } = await api.get<HistoryItem[]>('/buscas');
  return data;
}

export default api;
