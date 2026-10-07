import React from 'react';
import { ActivityIndicator, Pressable, Text, View, type ViewStyle } from 'react-native';

import { fonts, theme } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
};

const variants: Record<ButtonVariant, { bg: string; border: string; fg: string }> = {
  primary: { bg: theme.primary, border: theme.primary, fg: theme.onPrimary },
  secondary: { bg: theme.surface, border: theme.inputBorder, fg: theme.primary },
  danger: { bg: theme.surface, border: '#E8B7B6', fg: theme.statusUnavailableText },
};

export function Button({ label, onPress, variant = 'primary', disabled, loading, icon }: Props) {
  const isDisabled = disabled || loading;
  const v = variants[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) =>
        ({
          height: variant === 'primary' ? 52 : 46,
          borderRadius: 14,
          backgroundColor: v.bg,
          borderWidth: 1,
          borderColor: v.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        }) satisfies ViewStyle
      }
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon}
          <Text style={{ color: v.fg, fontFamily: fonts.bodyBold, fontSize: 15 }}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
