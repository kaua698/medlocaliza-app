import React from 'react';
import { View } from 'react-native';

import { theme } from '@/constants/theme';

// Cartões cinza no lugar do conteúdo enquanto carrega
export function Skeleton({ blocks = 3 }: { blocks?: number }) {
  return (
    <View style={{ gap: 12 }} accessibilityLabel="Carregando" accessibilityRole="progressbar">
      {Array.from({ length: blocks }).map((_, idx) => (
        <View
          key={idx}
          style={{
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 16,
            padding: 16,
            gap: 10,
          }}
        >
          <View style={{ height: 14, width: '55%', borderRadius: 7, backgroundColor: theme.stockTrack }} />
          <View style={{ height: 10, width: '80%', borderRadius: 5, backgroundColor: theme.stockTrack }} />
          <View style={{ height: 6, width: '100%', borderRadius: 3, backgroundColor: theme.stockTrack }} />
        </View>
      ))}
    </View>
  );
}
