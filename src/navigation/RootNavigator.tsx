import React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { theme } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { AuthStack } from '@/navigation/AuthStack';
import { MainTabs } from '@/navigation/MainTabs';

// Mostra o fluxo de login ou as abas principais conforme a sessão
export function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return user ? <MainTabs /> : <AuthStack />;
}
