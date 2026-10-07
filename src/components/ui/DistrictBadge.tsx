import React from 'react';
import { Text, View } from 'react-native';

import { fonts, theme } from '@/constants/theme';

type Props = {
  id: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'solid' | 'soft';
};

const sizes = {
  sm: { font: 11, px: 6, py: 1, radius: 6 },
  md: { font: 12, px: 8, py: 4, radius: 8 },
  lg: { font: 15, px: 12, py: 10, radius: 12 },
};

// Selo "DS 4": o distrito sanitário é a identidade visual do app
export function DistrictBadge({ id, size = 'md', tone = 'solid' }: Props) {
  const s = sizes[size];
  const solid = tone === 'solid';

  return (
    <View
      accessible
      accessibilityLabel={`Distrito sanitário ${id}`}
      style={{
        backgroundColor: solid ? theme.primary : theme.mintSoft,
        paddingHorizontal: s.px,
        paddingVertical: s.py,
        borderRadius: s.radius,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontFamily: fonts.mono, fontSize: s.font, color: solid ? theme.onPrimary : theme.primary }}>
        DS {id}
      </Text>
    </View>
  );
}
