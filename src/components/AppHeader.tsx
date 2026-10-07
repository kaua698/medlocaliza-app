import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '@/constants/theme';

type Props = {
  children: React.ReactNode;
  // Espaço extra embaixo, para um cartão "subir" sobre o cabeçalho (ex.: Perfil)
  extraBottom?: number;
  style?: StyleProp<ViewStyle>;
};

// Cabeçalho verde com cantos inferiores arredondados, usado em todas as telas principais
export function AppHeader({ children, extraBottom = 0, style }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16, paddingBottom: 22 + extraBottom }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.primary,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    gap: 16,
  },
});
