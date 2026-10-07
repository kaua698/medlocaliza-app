import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { AlertCircle, PackageX, Search, X } from 'lucide-react-native';

import { AppHeader } from '@/components/AppHeader';
import { DistrictSectionHeader } from '@/components/DistrictSectionHeader';
import { PharmacyCard } from '@/components/PharmacyCard';
import { RegionMap } from '@/components/RegionMap';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { InfoNote } from '@/components/ui/InfoNote';
import { Skeleton } from '@/components/ui/Skeleton';
import { fonts, theme } from '@/constants/theme';
import { MIN_SEARCH_LENGTH, useMedicationSearch } from '@/hooks/useMedicationSearch';
import { useUserLocation } from '@/hooks/useUserLocation';
import type { MainTabsParamList } from '@/navigation/MainTabs';
import { postBusca } from '@/services/backendApi';
import { getDistrictAvailability, groupByDistrict } from '@/services/grouping';
import { getNearestDistrito } from '@/services/location';
import type { MedicationRecord, MedicationResult } from '@/types';

// Espera o usuário parar de digitar antes de consultar a API
const SEARCH_DEBOUNCE_MS = 400;
// Só salva no histórico quando o termo fica parado por esse tempo (evita salvar "dip", "dipi"...)
const SAVE_HISTORY_DELAY_MS = 1500;

export function BuscaScreen() {
  const route = useRoute<RouteProp<MainTabsParamList, 'Buscar'>>();
  const { location, status: locationStatus } = useUserLocation();
  const { results, status, errorMessage, search, reset } = useMedicationSearch(location);

  const [termo, setTermo] = useState('');
  const [viewMode, setViewMode] = useState<'lista' | 'mapa'>('lista');
  const [soComEstoque, setSoComEstoque] = useState(false);
  const [fechados, setFechados] = useState<Record<number, boolean>>({});

  const listRef = useRef<SectionList<MedicationResult>>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef('');

  const nearest = useMemo(() => (location ? getNearestDistrito(location) : null), [location]);

  // O histórico é salvo 1,5 s depois da busca; a ref garante a localização mais recente nesse momento
  const locationRef = useRef(location);
  locationRef.current = location;

  const groups = useMemo(() => groupByDistrict(results), [results]);
  const districts = useMemo(() => getDistrictAvailability(groups), [groups]);
  const maxQuantidade = useMemo(() => Math.max(0, ...results.map((r) => r.quantidade)), [results]);

  // Seções da lista: aplica o filtro "só com estoque" e recolhe os distritos fechados
  const sections = useMemo(
    () =>
      groups
        .map((g) => {
          const visiveis = soComEstoque ? g.data.filter((r) => r.status !== 'indisponivel') : g.data;
          return { ...g, total: visiveis.length, data: fechados[g.distritoId] ? [] : visiveis };
        })
        .filter((g) => g.total > 0),
    [groups, soComEstoque, fechados],
  );

  const totalVisivel = sections.reduce((n, s) => n + s.total, 0);
  const comEstoque = results.filter((r) => r.status !== 'indisponivel').length;

  // Limpa os timers ao sair da tela
  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (status !== 'success') setViewMode('lista');
  }, [status]);

  const scheduleSave = (term: string, found: MedicationRecord[]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(() => {
      const key = term.trim().toLowerCase();
      if (!key || key === lastSaved.current) return;

      lastSaved.current = key;
      const loc = locationRef.current;
      postBusca({
        medicamento: term.trim(),
        latitude: loc?.latitude ?? null,
        longitude: loc?.longitude ?? null,
        distritoMaisProximo: loc ? getNearestDistrito(loc).distrito.id : null,
        quantidadeResultados: found.length,
      });
    }, SAVE_HISTORY_DELAY_MS);
  };

  const runSearch = async (text: string) => {
    setFechados({});
    const found = await search(text);
    if (found) scheduleSave(text, found);
  };

  const onChangeSearchText = (text: string) => {
    setTermo(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (saveTimer.current) clearTimeout(saveTimer.current);

    if (text.trim().length < MIN_SEARCH_LENGTH) {
      reset();
      return;
    }

    searchTimer.current = setTimeout(() => runSearch(text), SEARCH_DEBOUNCE_MS);
  };

  // Atalhos do Início e do Histórico abrem esta tela com um termo já escolhido
  const termoRecebido = route.params?.termo;
  const termoRecebidoTs = route.params?.ts;
  useEffect(() => {
    if (termoRecebido) {
      setTermo(termoRecebido);
      runSearch(termoRecebido);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termoRecebido, termoRecebidoTs]);

  const toggleDistrito = (id: number) => setFechados((f) => ({ ...f, [id]: !f[id] }));

  // Do mapa para a lista: abre só o distrito escolhido e rola até ele
  const showDistrict = (id: number) => {
    const fechar: Record<number, boolean> = {};
    for (const g of groups) fechar[g.distritoId] = g.distritoId !== id;
    setFechados(fechar);
    setViewMode('lista');
    setTimeout(() => {
      const sectionIndex = sections.findIndex((s) => s.distritoId === id);
      if (sectionIndex >= 0) {
        listRef.current?.scrollToLocation({ sectionIndex, itemIndex: 0, viewOffset: 60, animated: true });
      }
    }, 150);
  };

  const locationLabel =
    locationStatus === 'loading'
      ? 'Localizando...'
      : nearest
        ? `Perto do Distrito ${nearest.distrito.id} · ${nearest.distrito.bairro}`
        : 'Sem localização: resultados sem distância';

  return (
    <View style={styles.container}>
      <AppHeader>
        <View style={styles.searchBox}>
          <Search size={18} color={theme.primary} strokeWidth={2} />
          <TextInput
            value={termo}
            onChangeText={onChangeSearchText}
            onSubmitEditing={() => termo.trim().length >= MIN_SEARCH_LENGTH && runSearch(termo)}
            placeholder="Buscar medicamento (ex.: dipirona)"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Buscar medicamento"
            style={styles.searchInput}
          />
          {termo ? (
            <Pressable
              onPress={() => onChangeSearchText('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              style={styles.clearButton}
            >
              <X size={16} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {status === 'success' ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summary}>
              <Text style={styles.summaryStrong}>
                {results.length} {results.length === 1 ? 'unidade' : 'unidades'}
              </Text>{' '}
              · {comEstoque} com estoque
            </Text>
            <View style={styles.toggle} accessibilityRole="tablist">
              {(['lista', 'mapa'] as const).map((mode) => {
                const active = viewMode === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => setViewMode(mode)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[styles.toggleButton, active && styles.toggleButtonActive]}
                  >
                    <Text style={[styles.toggleText, active && styles.toggleTextActive]}>
                      {mode === 'lista' ? 'Lista' : 'Mapa'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <Text style={styles.summary}>{locationLabel}</Text>
        )}
      </AppHeader>

      {termo.trim().length > 0 && termo.trim().length < MIN_SEARCH_LENGTH ? (
        <Text style={styles.hint}>Digite pelo menos {MIN_SEARCH_LENGTH} letras</Text>
      ) : null}

      {status === 'idle' ? (
        <View style={styles.center}>
          <EmptyState
            icon={<Search size={28} color={theme.primary} />}
            title="Busque um medicamento"
            subtitle="Veja o estoque nas farmácias da rede municipal de saúde do Recife, agrupado por distrito."
          />
        </View>
      ) : null}

      {status === 'loading' ? (
        <View style={styles.padded}>
          <Skeleton blocks={3} />
        </View>
      ) : null}

      {status === 'empty' ? (
        <View style={styles.center}>
          <EmptyState
            icon={<PackageX size={28} color={theme.primary} />}
            title="Nenhum resultado"
            subtitle={`Não encontramos "${termo.trim()}" em nenhuma farmácia da rede. Confira a grafia ou tente o princípio ativo.`}
          />
        </View>
      ) : null}

      {status === 'error' ? (
        <View style={styles.center}>
          <EmptyState
            icon={<AlertCircle size={28} color={theme.primary} />}
            title="Algo deu errado"
            subtitle={errorMessage}
            actionLabel="Tentar novamente"
            onAction={() => runSearch(termo)}
          />
        </View>
      ) : null}

      {status === 'success' && viewMode === 'lista' ? (
        <SectionList
          ref={listRef}
          sections={sections}
          keyExtractor={(item, index) => `${item.distrito}-${item.unidade}-${item.codigo_produto}-${index}`}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          onScrollToIndexFailed={() => undefined}
          ListHeaderComponent={
            <View style={styles.filters}>
              <Chip
                label="Só com estoque"
                selected={soComEstoque}
                showCheck
                onPress={() => setSoComEstoque((v) => !v)}
              />
              <Text style={styles.filterHint}>Ordenado por distância</Text>
            </View>
          }
          renderSectionHeader={({ section }) => (
            <DistrictSectionHeader
              distritoId={section.distritoId}
              bairro={section.bairro}
              distanciaKm={section.distanciaKm}
              quantidade={section.total}
              aberto={!fechados[section.distritoId]}
              onToggle={() => toggleDistrito(section.distritoId)}
            />
          )}
          renderItem={({ item }) => <PharmacyCard result={item} maxQuantidade={maxQuantidade} />}
          ListEmptyComponent={
            <Text style={styles.filterEmpty}>Nenhuma unidade tem o medicamento em estoque agora.</Text>
          }
          ListFooterComponent={
            totalVisivel > 0 ? (
              <View style={{ marginTop: 22 }}>
                <InfoNote icon={false}>
                  A distância é até a sede do distrito sanitário, não até a farmácia. Confirme o estoque com a unidade
                  antes de ir.
                </InfoNote>
              </View>
            ) : null
          }
        />
      ) : null}

      {status === 'success' && viewMode === 'mapa' ? (
        <RegionMap districts={districts} location={location} onShowDistrict={showDistrict} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 14,
    backgroundColor: theme.surface,
  },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: theme.textPrimary },
  clearButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  summary: { flexShrink: 1, fontFamily: fonts.body, fontSize: 13, color: theme.onPrimarySoft },
  summaryStrong: { fontFamily: fonts.bodyBold, color: theme.onPrimary },
  toggle: { flexDirection: 'row', padding: 3, borderRadius: 10, backgroundColor: theme.onPrimaryOverlay },
  toggleButton: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  toggleButtonActive: { backgroundColor: theme.surface },
  toggleText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: theme.onPrimary },
  toggleTextActive: { fontFamily: fonts.bodyBold, color: theme.primary },
  hint: { marginHorizontal: 20, marginTop: 12, fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  padded: { padding: 20 },
  list: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  filterHint: { fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary },
  filterEmpty: { marginTop: 24, fontFamily: fonts.body, fontSize: 14, color: theme.textSecondary, textAlign: 'center' },
});
