import { useCallback, useMemo, useRef, useState } from 'react';

import { distritosSanitarios } from '@/constants/distritos';
import { getDistanceKm } from '@/services/location';
import { getStockStatus, searchMedicationAcrossDistricts } from '@/services/recifeApi';
import type { Coords, MedicationRecord, MedicationResult } from '@/types';

type Status = 'idle' | 'loading' | 'success' | 'empty' | 'error';

// Termos muito curtos trazem resultados demais e sobrecarregam a API
export const MIN_SEARCH_LENGTH = 3;

const statusOrder: Record<MedicationResult['status'], number> = { disponivel: 0, baixo: 1, indisponivel: 2 };

// Ordena: primeiro quem tem estoque, depois pela distância (sem distância vai para o fim)
function compareResults(a: MedicationResult, b: MedicationResult) {
  const byStock = (a.status === 'indisponivel' ? 1 : 0) - (b.status === 'indisponivel' ? 1 : 0);
  if (byStock !== 0) return byStock;

  if (a.distanciaKm === null && b.distanciaKm === null) return statusOrder[a.status] - statusOrder[b.status];
  if (a.distanciaKm === null) return 1;
  if (b.distanciaKm === null) return -1;
  return a.distanciaKm - b.distanciaKm || statusOrder[a.status] - statusOrder[b.status];
}

// Acrescenta distância e status a cada registro. Fica separado da busca para ser
// recalculado quando a localização chega depois do resultado.
function enrich(records: MedicationRecord[], location: Coords | null): MedicationResult[] {
  return records
    .map<MedicationResult>((r) => {
      const distrito = distritosSanitarios.find((d) => d.id === r.distrito);

      return {
        ...r,
        distanciaKm:
          location && distrito
            ? getDistanceKm(location.latitude, location.longitude, distrito.latitude, distrito.longitude)
            : null,
        distritoBairro: distrito?.bairro ?? 'Distrito não identificado',
        status: getStockStatus(r.quantidade),
      };
    })
    .sort(compareResults);
}

export function useMedicationSearch(location: Coords | null) {
  const [records, setRecords] = useState<MedicationRecord[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // Cada busca recebe um número; só a mais recente pode atualizar a tela.
  // Evita que uma resposta lenta de "dip" sobrescreva a de "dipirona".
  const requestId = useRef(0);

  const results = useMemo(() => enrich(records, location), [records, location]);

  const reset = useCallback(() => {
    requestId.current += 1;
    setRecords([]);
    setErrorMessage('');
    setStatus('idle');
  }, []);

  // Devolve os registros encontrados (ou null se a busca foi descartada/falhou)
  const search = useCallback(
    async (termo: string): Promise<MedicationRecord[] | null> => {
      const termoLimpo = termo.trim();
      if (termoLimpo.length < MIN_SEARCH_LENGTH) {
        reset();
        return null;
      }

      const id = ++requestId.current;
      setStatus('loading');
      setErrorMessage('');

      try {
        const found = await searchMedicationAcrossDistricts(termoLimpo);
        if (id !== requestId.current) return null;

        setRecords(found);
        setStatus(found.length === 0 ? 'empty' : 'success');
        return found;
      } catch (err) {
        if (id !== requestId.current) return null;
        setRecords([]);
        setErrorMessage(err instanceof Error ? err.message : 'Erro desconhecido');
        setStatus('error');
        return null;
      }
    },
    [reset],
  );

  return { results, status, errorMessage, search, reset };
}
