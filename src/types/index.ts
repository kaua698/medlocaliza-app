export interface User {
  id: string;
  nome: string;
  email: string;
}

export type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (nome: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

export type Coords = { latitude: number; longitude: number };

export type StockStatus = 'disponivel' | 'baixo' | 'indisponivel';

// Registro como vem da API de dados abertos do Recife (um por produto/unidade de saúde)
export interface MedicationRecord {
  distrito: number;
  unidade: string;
  classe: string;
  apresentacao: string;
  tipo_produto: string;
  codigo_produto: number;
  produto: string;
  cadum: number;
  quantidade: number;
}

// Registro enriquecido no app com distância e status de estoque
export interface MedicationResult extends MedicationRecord {
  // Distância até a sede do distrito sanitário da unidade (aproximação)
  distanciaKm: number | null;
  distritoBairro: string;
  status: StockStatus;
}

export interface HistoryItem {
  id: string;
  usuarioId: string;
  medicamento: string;
  latitude: number | null;
  longitude: number | null;
  distritoMaisProximo: number | null;
  quantidadeResultados: number;
  timestamp: string;
}
