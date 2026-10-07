import React from 'react';
import { Text, View } from 'react-native';

import { fonts, theme } from '@/constants/theme';
import type { StockStatus } from '@/types';

export const stockStatusConfig: Record<StockStatus, { label: string; color: string; text: string; bg: string }> = {
  disponivel: {
    label: 'Disponível',
    color: theme.statusAvailable,
    text: theme.statusAvailableText,
    bg: theme.statusAvailableBg,
  },
  baixo: { label: 'Baixo', color: theme.statusLow, text: theme.statusLowText, bg: theme.statusLowBg },
  indisponivel: {
    label: 'Sem estoque',
    color: theme.statusUnavailable,
    text: theme.statusUnavailableText,
    bg: theme.statusUnavailableBg,
  },
};

export function Badge({ status }: { status: StockStatus }) {
  const { label, color, text, bg } = stockStatusConfig[status];

  return (
    <View
      accessible
      accessibilityLabel={`Estoque: ${label}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        backgroundColor: bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ color: text, fontFamily: fonts.bodyBold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}
