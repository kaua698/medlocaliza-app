import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';

type Props = Pick<
  TextInputProps,
  | 'placeholder'
  | 'value'
  | 'onChangeText'
  | 'secureTextEntry'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'onSubmitEditing'
  | 'onBlur'
  | 'keyboardType'
  | 'returnKeyType'
  | 'autoComplete'
  | 'textContentType'
  | 'editable'
  | 'autoFocus'
> & {
  label?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  errorMessage?: string;
};

export function Input({ label, icon, right, errorMessage, secureTextEntry, ...inputProps }: Props) {
  const [hidden, setHidden] = useState(true);
  const showError = Boolean(errorMessage);

  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: theme.textMuted }}>{label}</Text>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: showError ? theme.statusUnavailable : theme.inputBorder,
          borderRadius: 12,
          backgroundColor: theme.surface,
          paddingLeft: 14,
          paddingRight: secureTextEntry || right ? 4 : 14,
          height: 50,
        }}
      >
        {icon ? <View style={{ marginRight: 10 }}>{icon}</View> : null}
        <TextInput
          {...inputProps}
          secureTextEntry={secureTextEntry && hidden}
          accessibilityLabel={label || inputProps.placeholder}
          placeholderTextColor={theme.textSecondary}
          style={{ flex: 1, color: theme.textPrimary, fontFamily: fonts.body, fontSize: 15 }}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar senha' : 'Esconder senha'}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            {hidden ? <Eye size={20} color={theme.textSecondary} /> : <EyeOff size={20} color={theme.textSecondary} />}
          </Pressable>
        ) : null}
        {right}
      </View>

      {showError ? (
        <Text style={{ color: theme.statusUnavailableText, fontFamily: fonts.body, fontSize: 12 }}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}
