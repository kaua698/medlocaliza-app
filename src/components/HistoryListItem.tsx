import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Pill, RotateCcw } from 'lucide-react-native';

import { distritosSanitarios } from '@/constants/distritos';
import { fonts, theme } from '@/constants/theme';
import type { HistoryItem } from '@/types';

import { DistrictBadge } from './ui/DistrictBadge';

type Props = {
  item: HistoryItem;
  // Texto do canto direito (hora, "ontem", "há 2 h"...)
  quando: string;
  onPress: () => void;
  variant?: 'card' | 'row';
};

export function HistoryListItem({ item, quando, onPress, variant = 'card' }: Props) {
  const distrito = distritosSanitarios.find((d) => d.id === item.distritoMaisProximo);
  const n = item.quantidadeResultados;
  const meta = `${distrito ? distrito.bairro : 'Sem localização'} · ${n} ${n === 1 ? 'resultado' : 'resultados'}`;
  const isCard = variant === 'card';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Buscar ${item.medicamento} de novo. ${meta}`}
      style={({ pressed }) => [isCard ? styles.card : styles.row, { opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={styles.iconWrap}>
        <Pill size={18} color={theme.primary} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.medicamento}>{item.medicamento}</Text>
        <View style={styles.metaRow}>
          {isCard && distrito ? <DistrictBadge id={distrito.id} size="sm" tone="soft" /> : null}
          <Text style={styles.meta}>{meta}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={styles.time}>{quando}</Text>
        {isCard ? <RotateCcw size={16} color={theme.primary} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: { flex: 1, gap: 3 },
  medicamento: { fontFamily: fonts.heading, fontSize: 15, color: theme.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { flexShrink: 1, fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary },
  right: { alignItems: 'flex-end', gap: 4 },
  time: { fontFamily: fonts.body, fontSize: 12, color: theme.textSecondary },
});
