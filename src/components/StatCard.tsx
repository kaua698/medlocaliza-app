import React from 'react';
import { Text, View } from 'react-native';

import { fonts, theme } from '@/constants/theme';

type Props = {
  label: string;
  value: string;
  // Valores em texto (ex.: nome do bairro) usam fonte menor que números
  compact?: boolean;
};

export function StatCard({ label, value, compact = false }: Props) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: 16,
        padding: 16,
        gap: 6,
      }}
    >
      <Text
        numberOfLines={2}
        style={{ fontFamily: fonts.headingBold, fontSize: compact ? 20 : 28, color: theme.primary }}
      >
        {value}
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary }}>{label}</Text>
    </View>
  );
}
