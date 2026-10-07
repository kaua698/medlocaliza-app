import React from 'react';
import { Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';

// Aviso discreto sobre a origem e a confiabilidade dos dados
export function InfoNote({ children, icon = true }: { children: React.ReactNode; icon?: boolean }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: theme.infoBackground,
      }}
    >
      {icon ? <ShieldCheck size={18} color={theme.primary} /> : null}
      <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: theme.textMuted }}>
        {children}
      </Text>
    </View>
  );
}
