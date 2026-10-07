import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MapPin, Search, SearchX } from 'lucide-react-native';

import { AppHeader } from '@/components/AppHeader';
import { HistoryListItem } from '@/components/HistoryListItem';
import { StatCard } from '@/components/StatCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { distritosSanitarios } from '@/constants/distritos';
import { fonts, theme } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserLocation } from '@/hooks/useUserLocation';
import type { MainTabsParamList } from '@/navigation/MainTabs';
import { getBuscas } from '@/services/backendApi';
import { getNearestDistrito } from '@/services/location';
import { formatRelativeTime, getGreeting } from '@/services/time';
import type { HistoryItem } from '@/types';

// Medicamentos comuns na rede básica, usados como atalho de busca
const BUSCAS_RAPIDAS = ['Dipirona', 'Losartana', 'Metformina', 'Paracetamol', 'Amoxicilina'];

// Distrito que mais aparece no histórico; em caso de empate, o da busca mais recente
function getDistritoPrincipal(items: HistoryItem[]) {
  const counts = new Map<number, { count: number; lastTimestamp: string }>();

  for (const item of items) {
    if (item.distritoMaisProximo == null) continue;
    const prev = counts.get(item.distritoMaisProximo);
    counts.set(item.distritoMaisProximo, {
      count: (prev?.count ?? 0) + 1,
      lastTimestamp: prev && prev.lastTimestamp > item.timestamp ? prev.lastTimestamp : item.timestamp,
    });
  }

  let bestId: number | null = null;
  let best = { count: -1, lastTimestamp: '' };

  for (const [id, meta] of counts) {
    if (meta.count > best.count || (meta.count === best.count && meta.lastTimestamp > best.lastTimestamp)) {
      bestId = id;
      best = meta;
    }
  }

  return bestId;
}

export function DashboardScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabsParamList>>();
  const { location } = useUserLocation();

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const nearest = useMemo(() => (location ? getNearestDistrito(location) : null), [location]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      (async () => {
        try {
          setLoading(true);
          setError(false);
          const data = await getBuscas();
          if (active) setItems(data);
        } catch {
          if (active) setError(true);
        } finally {
          if (active) setLoading(false);
        }
      })();

      return () => {
        active = false;
      };
    }, []),
  );

  const distritoPrincipal = useMemo(() => {
    const id = getDistritoPrincipal(items);
    return distritosSanitarios.find((d) => d.id === id)?.bairro ?? '—';
  }, [items]);

  const buscar = (termo?: string) => navigation.navigate('Buscar', termo ? { termo, ts: Date.now() } : undefined);

  const firstName = user?.nome ? user.nome.trim().split(' ')[0] : '';
  const inicial = firstName[0]?.toUpperCase() ?? '';

  return (
    <View style={styles.container}>
      <AppHeader>
        <View style={styles.greetingRow}>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {firstName}
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Perfil')}
            accessibilityRole="button"
            accessibilityLabel="Abrir perfil"
            style={styles.avatar}
          >
            <Text style={styles.avatarLetter}>{inicial}</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => buscar()}
          accessibilityRole="search"
          accessibilityLabel="Buscar medicamento"
          style={({ pressed }) => [styles.searchPill, { opacity: pressed ? 0.9 : 1 }]}
        >
          <Search size={20} color={theme.primary} strokeWidth={2} />
          <Text style={styles.searchPlaceholder}>Qual medicamento você procura?</Text>
        </Pressable>

        {nearest ? (
          <View style={styles.locationChip}>
            <MapPin size={14} color={theme.mint} strokeWidth={2} />
            <Text style={styles.locationText}>
              Você está perto do <Text style={{ fontFamily: fonts.bodyBold }}>Distrito {nearest.distrito.id} · {nearest.distrito.bairro}</Text>
            </Text>
          </View>
        ) : null}
      </AppHeader>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Buscas rápidas</Text>
          <View style={styles.chips}>
            {BUSCAS_RAPIDAS.map((nome) => (
              <Chip key={nome} label={nome} onPress={() => buscar(nome)} />
            ))}
          </View>
        </View>

        {loading ? <Skeleton blocks={2} /> : null}

        {!loading && error ? (
          <Text style={styles.errorText}>Não foi possível carregar seu resumo. Verifique se a API está rodando.</Text>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <EmptyState
            icon={<SearchX size={28} color={theme.primary} />}
            title="Nenhuma busca ainda"
            subtitle="Procure um medicamento para ver em quais farmácias da rede ele está disponível."
            actionLabel="Buscar agora"
            onAction={() => buscar()}
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Seu resumo</Text>
              <View style={styles.stats}>
                <StatCard value={String(items.length)} label={items.length === 1 ? 'busca feita' : 'buscas feitas'} />
                <StatCard value={distritoPrincipal} label="distrito mais buscado" compact />
              </View>
            </View>

            <View style={[styles.section, { gap: 4 }]}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Buscas recentes</Text>
                <Pressable onPress={() => navigation.navigate('Historico')} accessibilityRole="link" hitSlop={8}>
                  <Text style={styles.link}>Ver tudo</Text>
                </Pressable>
              </View>
              {items.slice(0, 3).map((item) => (
                <HistoryListItem
                  key={item.id}
                  item={item}
                  variant="row"
                  quando={formatRelativeTime(item.timestamp)}
                  onPress={() => buscar(item.medicamento)}
                />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  greetingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontFamily: fonts.body, fontSize: 13, color: theme.onPrimaryMuted },
  name: { fontFamily: fonts.headingBold, fontSize: 24, color: theme.onPrimary },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontFamily: fonts.headingBold, fontSize: 17, color: theme.primaryDark },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 54,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: theme.surface,
    shadowColor: '#042820',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  searchPlaceholder: { fontFamily: fonts.body, fontSize: 15, color: theme.textSecondary },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: theme.onPrimaryOverlay,
  },
  locationText: { fontFamily: fonts.body, fontSize: 12, color: theme.onPrimary },
  content: { padding: 20, paddingBottom: 32, gap: 28 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 16, color: theme.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stats: { flexDirection: 'row', gap: 12 },
  link: { fontFamily: fonts.bodyBold, fontSize: 13, color: theme.primary },
  errorText: { fontFamily: fonts.body, fontSize: 14, color: theme.statusUnavailableText },
});
