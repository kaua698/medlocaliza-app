import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { getBuscas } from '@/services/backendApi';
import type { HistoryItem } from '@/types';

type Status = 'loading' | 'success' | 'empty' | 'error';

// Recarrega o histórico sempre que a tela ganha foco
export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [status, setStatus] = useState<Status>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getBuscas();
      setItems(data);
      setStatus(data.length > 0 ? 'success' : 'empty');
    } catch {
      setStatus('error');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { items, status, reload: load };
}
