import React, { useMemo } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { AlertCircle, Clock } from 'lucide-react-native';

import { AppHeader } from '@/components/AppHeader';
import { HistoryListItem } from '@/components/HistoryListItem';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { fonts, theme } from '@/constants/theme';
import { useHistory } from '@/hooks/useHistory';
import type { MainTabsParamList } from '@/navigation/MainTabs';
import { formatHistoryTime, getDayGroup } from '@/services/time';
import type { HistoryItem } from '@/types';

const GROUP_ORDER = ['Hoje', 'Ontem', 'Esta semana', 'Anteriores'] as const;

export function HistoricoScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabsParamList>>();
  const { items, status, reload } = useHistory();

  // Agrupa por dia: Hoje, Ontem, Esta semana, Anteriores
  const sections = useMemo(() => {
    const byGroup = new Map<string, HistoryItem[]>();
    for (const item of items) {
      const g = getDayGroup(item.timestamp);
      byGroup.set(g, [...(byGroup.get(g) ?? []), item]);
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({ title: g, data: byGroup.get(g)! }));
  }, [items]);

  const buscarDeNovo = (termo: string) => navigation.navigate('Buscar', { termo, ts: Date.now() });

  return (
    <View style={styles.container}>
      <AppHeader>
        <View style={{ gap: 4 }}>
          <Text style={styles.title} accessibilityRole="header">
            Histórico
          </Text>
          <Text style={styles.subtitle}>Toque em uma busca para repetir</Text>
        </View>
      </AppHeader>

      {status === 'loading' ? (
        <View style={styles.padded}>
          <Skeleton blocks={4} />
        </View>
      ) : null}

      {status === 'empty' ? (
        <View style={styles.center}>
          <EmptyState
            icon={<Clock size={28} color={theme.primary} />}
            title="Nenhuma busca ainda"
            subtitle="Suas buscas de medicamentos aparecem aqui, para você repetir com um toque."
            actionLabel="Buscar agora"
            onAction={() => navigation.navigate('Buscar')}
          />
        </View>
      ) : null}

      {status === 'error' ? (
        <View style={styles.center}>
          <EmptyState
            icon={<AlertCircle size={28} color={theme.primary} />}
            title="Erro ao carregar"
            subtitle="Não foi possível carregar seu histórico. Verifique sua conexão e se a API está rodando."
            actionLabel="Tentar novamente"
            onAction={reload}
          />
        </View>
      ) : null}

      {status === 'success' ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={theme.primary} />}
          renderSectionHeader={({ section }) => <Text style={styles.groupTitle}>{section.title}</Text>}
          renderItem={({ item }) => (
            <HistoryListItem
              item={item}
              quando={formatHistoryTime(item.timestamp)}
              onPress={() => buscarDeNovo(item.medicamento)}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          showsVerticalScrollIndicator={false}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  title: { fontFamily: fonts.headingBold, fontSize: 24, color: theme.onPrimary },
  subtitle: { fontFamily: fonts.body, fontSize: 13, color: theme.onPrimarySoft },
  padded: { padding: 20 },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  list: { paddingHorizontal: 20, paddingBottom: 28 },
  groupTitle: {
    marginTop: 22,
    marginBottom: 10,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: theme.textSecondary,
  },
});
