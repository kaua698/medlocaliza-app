import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

import { fonts, theme } from '@/constants/theme';
import { formatDistance } from '@/services/location';

import { DistrictBadge } from './ui/DistrictBadge';

type Props = {
  distritoId: number;
  bairro: string;
  distanciaKm: number | null;
  quantidade: number;
  aberto: boolean;
  onToggle: () => void;
};

// Cabeçalho de cada grupo de resultados: um por distrito sanitário
export function DistrictSectionHeader({ distritoId, bairro, distanciaKm, quantidade, aberto, onToggle }: Props) {
  const unidades = `${quantidade} ${quantidade === 1 ? 'unidade' : 'unidades'}`;
  const distancia = distanciaKm !== null ? `≈ ${formatDistance(distanciaKm)} da sede · ` : '';

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: aberto }}
      accessibilityLabel={`Distrito ${bairro}, ${unidades}. ${aberto ? 'Recolher' : 'Expandir'}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 18, paddingBottom: 10 }}
    >
      <DistrictBadge id={distritoId} />
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={{ fontFamily: fonts.heading, fontSize: 15, color: theme.textPrimary }}>{bairro}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary }}>
          {distancia}
          {unidades}
        </Text>
      </View>
      {aberto ? (
        <ChevronUp size={18} color={theme.textSecondary} />
      ) : (
        <ChevronDown size={18} color={theme.textSecondary} />
      )}
    </Pressable>
  );
}
