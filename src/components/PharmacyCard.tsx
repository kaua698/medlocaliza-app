import React from 'react';
import { Text, View } from 'react-native';

import { fonts, theme } from '@/constants/theme';
import type { MedicationResult } from '@/types';

import { Badge } from './ui/Badge';
import { StockBar } from './ui/StockBar';

type Props = {
  result: MedicationResult;
  // Maior quantidade entre os resultados, para a barra de estoque ficar proporcional
  maxQuantidade: number;
};

export function PharmacyCard({ result, maxQuantidade }: Props) {
  const apresentacao = [result.produto, result.apresentacao].filter(Boolean).join(' · ');

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontFamily: fonts.heading, fontSize: 15, color: theme.textPrimary }}>{result.unidade}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary }}>{apresentacao}</Text>
        </View>
        <Badge status={result.status} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <StockBar ratio={maxQuantidade > 0 ? result.quantidade / maxQuantidade : 0} status={result.status} />
        <Text
          style={{ fontFamily: fonts.mono, fontSize: 12, color: theme.textMuted, minWidth: 64, textAlign: 'right' }}
        >
          {result.quantidade.toLocaleString('pt-BR')} un.
        </Text>
      </View>
    </View>
  );
}
