import React from 'react';
import { Text, View } from 'react-native';

import { fonts, theme } from '@/constants/theme';
import { Button } from './Button';

type Props = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, subtitle, actionLabel, onAction }: Props) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 24, paddingHorizontal: 12, gap: 8 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          backgroundColor: theme.mintSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}
      >
        {icon}
      </View>
      <Text style={{ fontFamily: fonts.heading, fontSize: 17, color: theme.textPrimary, textAlign: 'center' }}>
        {title}
      </Text>
      <Text
        style={{
          fontFamily: fonts.body,
          fontSize: 14,
          lineHeight: 20,
          color: theme.textSecondary,
          textAlign: 'center',
          maxWidth: 300,
        }}
      >
        {subtitle}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 10, alignSelf: 'stretch', paddingHorizontal: 32 }}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
