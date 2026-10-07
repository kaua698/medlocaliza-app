import axios from 'axios';

import { STOCK_THRESHOLD_LOW } from '@/constants/theme';
import type { MedicationRecord, StockStatus } from '@/types';

const recifeApi = axios.create({
  baseURL: 'https://dados.recife.pe.gov.br/api/3/action',
  timeout: 15000,
});

// Um conjunto de dados (resource_id) por distrito sanitário no portal Dados Recife (CKAN),
// na mesma ordem de distritosSanitarios. Se a Prefeitura trocar os IDs, atualize aqui.
const RESOURCE_IDS = [
  '537f0b95-4eb7-4912-9d7c-32caf9fd68ac',
  '30e87813-b5a3-4cbd-b35e-b09156f52698',
  '832ae42d-0163-45e8-82c1-a4e00a5ec1b6',
  'a4d419a8-4355-4ae9-b116-9cc35b914f50',
  '77040c32-2a39-4416-ba93-5c7386b46dcb',
  'ac869f94-a655-4388-871b-9957b0a642a4',
  '97109f18-a189-4084-acaf-b3aff6e65d51',
  '2e411ebc-0bef-4e03-ae34-2b792b5468c2',
] as const;

// Máximo de registros por distrito em cada consulta
const LIMIT_PER_DISTRICT = 50;

type DatastoreResponse = {
  success?: boolean;
  result?: { records?: MedicationRecord[] };
};

async function searchDistrict(resourceId: string, termo: string): Promise<MedicationRecord[]> {
  const { data } = await recifeApi.get<DatastoreResponse>('/datastore_search', {
    params: {
      resource_id: resourceId,
      q: JSON.stringify({ produto: termo }),
      limit: LIMIT_PER_DISTRICT,
    },
  });

  if (!data?.success || !Array.isArray(data.result?.records)) {
    throw new Error('Resposta inesperada da API do Recife');
  }

  // A API às vezes devolve números como texto; normaliza para não quebrar contas e comparações
  return data.result.records.map((r) => ({
    ...r,
    distrito: Number(r.distrito),
    quantidade: Number(r.quantidade) || 0,
  }));
}

// Consulta os 8 distritos em paralelo. allSettled mantém os resultados dos distritos
// que responderam mesmo se algum falhar; só dá erro se todos falharem.
export async function searchMedicationAcrossDistricts(termo: string): Promise<MedicationRecord[]> {
  const termoLimpo = termo.trim();
  if (!termoLimpo) return [];

  const settled = await Promise.allSettled(RESOURCE_IDS.map((id) => searchDistrict(id, termoLimpo)));

  if (settled.every((s) => s.status === 'rejected')) {
    throw new Error('Não foi possível consultar o estoque agora. Verifique sua conexão e tente de novo.');
  }

  return settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : []));
}

export function getStockStatus(quantidade: number): StockStatus {
  if (quantidade <= 0) return 'indisponivel';
  if (quantidade < STOCK_THRESHOLD_LOW) return 'baixo';
  return 'disponivel';
}
