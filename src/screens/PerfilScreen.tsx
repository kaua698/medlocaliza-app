import React, { useMemo } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Database, Info, LogOut, MapPin, RefreshCw } from 'lucide-react-native';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DistrictBadge } from '@/components/ui/DistrictBadge';
import { fonts, theme } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserLocation } from '@/hooks/useUserLocation';
import { formatDistance, getNearestDistrito } from '@/services/location';

const DADOS_RECIFE_URL = 'http://dados.recife.pe.gov.br/';

const COMO_CALCULAMOS =
  'A Prefeitura informa a qual distrito sanitário cada farmácia pertence, mas não o endereço dela. ' +
  'Por isso, o app mede a distância em linha reta (fórmula de Haversine) entre você e a sede do distrito. ' +
  'É uma aproximação da região onde a farmácia está.';

export function PerfilScreen() {
  const { user, signOut } = useAuth();
  const { location, status, requestAgain } = useUserLocation();

  const regiao = useMemo(
    () => (status === 'granted' && location ? getNearestDistrito(location) : null),
    [location, status],
  );

  const inicial = user?.nome?.trim()?.[0]?.toUpperCase() ?? '';

  return (
    <View style={styles.container}>
      <AppHeader extraBottom={40} style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarLetter}>{inicial}</Text>
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={styles.name}>{user?.nome ?? '—'}</Text>
          <Text style={styles.email}>{user?.email ?? '—'}</Text>
        </View>
      </AppHeader>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.raisedCard}>
          <Text style={styles.cardTitle}>Sua região</Text>

          {status === 'loading' ? <Text style={styles.muted}>Localizando...</Text> : null}

          {regiao ? (
            <View style={styles.regionRow}>
              <DistrictBadge id={regiao.distrito.id} size="lg" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.regionName}>Distrito {regiao.distrito.bairro}</Text>
                <Text style={styles.muted}>≈ {formatDistance(regiao.distanciaKm)} até a sede do distrito</Text>
              </View>
            </View>
          ) : null}

          {status === 'denied' || status === 'error' ? (
            <View style={styles.regionRow}>
              <MapPin size={20} color={theme.textSecondary} />
              <Text style={[styles.muted, { flex: 1 }]}>
                Localização indisponível. Libere a permissão para ver o distrito mais perto de você.
              </Text>
            </View>
          ) : null}

          <Button
            label="Atualizar localização"
            variant="secondary"
            onPress={requestAgain}
            icon={<RefreshCw size={16} color={theme.primary} />}
          />
        </Card>

        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <Text style={[styles.cardTitle, { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 }]}>
            Sobre os dados
          </Text>
          <Pressable
            onPress={() => Linking.openURL(DADOS_RECIFE_URL)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.menuRow, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Database size={18} color={theme.primary} />
            <Text style={styles.menuText}>Fonte: Dados Recife</Text>
            <ChevronRight size={16} color={theme.textSecondary} />
          </Pressable>
          <Pressable
            onPress={() => Alert.alert('Como calculamos a distância', COMO_CALCULAMOS)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.menuRow, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Info size={18} color={theme.primary} />
            <Text style={styles.menuText}>Como calculamos a distância</Text>
            <ChevronRight size={16} color={theme.textSecondary} />
          </Pressable>
        </Card>

        <Button
          label="Sair da conta"
          variant="danger"
          onPress={signOut}
          icon={<LogOut size={16} color={theme.statusUnavailableText} />}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { alignItems: 'center', gap: 10 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.mint,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontFamily: fonts.headingBold, fontSize: 28, color: theme.primaryDark },
  name: { fontFamily: fonts.headingBold, fontSize: 20, color: theme.onPrimary },
  email: { fontFamily: fonts.body, fontSize: 13, color: theme.onPrimarySoft },
  // O conteúdo sobe 40 px por cima do cabeçalho verde
  scroll: { marginTop: -40 },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  raisedCard: {
    gap: 14,
    borderRadius: 20,
    shadowColor: '#042820',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  cardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: theme.textSecondary,
  },
  regionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  regionName: { fontFamily: fonts.heading, fontSize: 17, color: theme.textPrimary },
  muted: { fontFamily: fonts.body, fontSize: 13, color: theme.textSecondary },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E8F0EC',
  },
  menuText: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: theme.textPrimary },
});
