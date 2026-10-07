import React from 'react';
import { View } from 'react-native';

import { theme } from '@/constants/theme';
import type { StockStatus } from '@/types';

const colors: Record<StockStatus, string> = {
  disponivel: theme.statusAvailable,
  baixo: theme.statusLow,
  indisponivel: theme.statusUnavailable,
};

type Props = {
  // 0 a 1: quantidade da unidade em relação à maior quantidade da busca
  ratio: number;
  status: StockStatus;
};

export function StockBar({ ratio, status }: Props) {
  const pct = status === 'indisponivel' ? 0 : Math.max(0.06, Math.min(1, ratio));

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={{ flex: 1, height: 6, borderRadius: 999, backgroundColor: theme.stockTrack, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: 999, backgroundColor: colors[status] }} />
    </View>
  );
}
