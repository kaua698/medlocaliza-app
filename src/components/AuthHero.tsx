import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Cross } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';

type Props = {
  title: string;
  subtitle?: string;
  compact?: boolean;
};

// Topo verde das telas de Login e Cadastro: logo, título e anéis decorativos
export function AuthHero({ title, subtitle, compact = false }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + (compact ? 28 : 48), paddingBottom: compact ? 28 : 40 }]}>
      <Svg width={260} height={260} viewBox="0 0 260 260" style={styles.rings} pointerEvents="none">
        {[40, 80, 120].map((r) => (
          <Circle key={r} cx={130} cy={130} r={r} stroke={theme.mint} strokeWidth={2} fill="none" />
        ))}
      </Svg>

      <View style={styles.logo}>
        <Cross size={26} color={theme.primary} strokeWidth={2} />
      </View>

      <Text style={[styles.title, compact && { fontSize: 26 }]} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.primary,
    paddingHorizontal: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  rings: { position: 'absolute', right: -70, top: -40, opacity: 0.16 },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: theme.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 24,
    fontFamily: fonts.headingBold,
    fontSize: 32,
    lineHeight: 37,
    color: theme.onPrimary,
  },
  subtitle: { marginTop: 12, fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: theme.onPrimarySoft },
});
