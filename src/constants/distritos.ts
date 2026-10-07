// DISTRITOS SANITÁRIOS — coordenadas das sedes dos 8 distritos de Recife usadas como referência no cálculo de distância
// A API não fornece lat/long por farmácia, por isso usamos a sede do distrito como ponto de aproximação
// Para adicionar ou corrigir coordenadas, edite os valores de latitude e longitude de cada entrada
export type DistritoSanitario = {
  id: number;
  bairro: string;
  latitude: number;
  longitude: number;
};

export const distritosSanitarios: DistritoSanitario[] = [
  { id: 1, bairro: 'Boa Vista', latitude: -8.0596, longitude: -34.8911 },
  { id: 2, bairro: 'Encruzilhada', latitude: -8.0341, longitude: -34.8916 },
  { id: 3, bairro: 'Casa Amarela', latitude: -8.0234, longitude: -34.9180 },
  { id: 4, bairro: 'Torre', latitude: -8.0517, longitude: -34.9197 },
  { id: 5, bairro: 'Afogados', latitude: -8.0825, longitude: -34.9086 },
  { id: 6, bairro: 'IPSEP', latitude: -8.1100, longitude: -34.9020 },
  { id: 7, bairro: 'Córrego do Euclides', latitude: -8.0050, longitude: -34.9420 },
  { id: 8, bairro: 'Cohab/Ibura', latitude: -8.1080, longitude: -34.9430 },
];

