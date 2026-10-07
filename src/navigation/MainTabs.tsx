import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { History, House, Search, User, type LucideIcon } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';
import { BuscaScreen } from '@/screens/BuscaScreen';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { HistoricoScreen } from '@/screens/HistoricoScreen';
import { PerfilScreen } from '@/screens/PerfilScreen';

export type MainTabsParamList = {
  Dashboard: undefined;
  // `termo` abre a busca já preenchida (atalhos do Início e do Histórico)
  Buscar: { termo?: string; ts?: number } | undefined;
  Historico: undefined;
  Perfil: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

// Ícone da aba com uma "pílula" de fundo quando está ativa
const tabIcon =
  (Icon: LucideIcon) =>
  ({ color, focused }: { color: string; focused: boolean }) => (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: focused ? theme.mintSoft : 'transparent',
      }}
    >
      <Icon color={color} size={20} strokeWidth={1.8} />
    </View>
  );

export function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11 },
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          height: 66 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
        },
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Início', tabBarIcon: tabIcon(House) }} />
      <Tab.Screen name="Buscar" component={BuscaScreen} options={{ tabBarIcon: tabIcon(Search) }} />
      <Tab.Screen name="Historico" component={HistoricoScreen} options={{ title: 'Histórico', tabBarIcon: tabIcon(History) }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ tabBarIcon: tabIcon(User) }} />
    </Tab.Navigator>
  );
}
