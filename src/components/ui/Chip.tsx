import React from 'react';
import { Pressable, Text } from 'react-native';
import { Check } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  showCheck?: boolean;
};

export function Chip({ label, onPress, selected = false, showCheck = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: selected ? theme.primary : theme.inputBorder,
        backgroundColor: selected ? theme.primary : theme.surface,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {showCheck && selected ? <Check size={14} color={theme.onPrimary} strokeWidth={2.6} /> : null}
      <Text
        style={{
          fontFamily: selected ? fonts.bodyBold : fonts.bodyMedium,
          fontSize: 14,
          color: selected ? theme.onPrimary : theme.textPrimary,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
