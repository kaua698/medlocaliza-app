import { distritosSanitarios } from '@/constants/distritos';
import type { MedicationResult, StockStatus } from '@/types';

export type DistrictGroup = {
  distritoId: number;
  bairro: string;
  distanciaKm: number | null;
  // Quantas unidades do distrito têm o medicamento (disponível ou baixo)
  comEstoque: number;
  baixo: number;
  data: MedicationResult[];
};

export type DistrictAvailability = 'com-estoque' | 'so-baixo' | 'sem-resultado';

const statusOrder: Record<StockStatus, number> = { disponivel: 0, baixo: 1, indisponivel: 2 };

// Agrupa os resultados por distrito sanitário, do mais perto ao mais longe.
// Dentro de cada distrito: primeiro quem tem estoque, depois a maior quantidade.
export function groupByDistrict(results: MedicationResult[]): DistrictGroup[] {
  const map = new Map<number, DistrictGroup>();

  for (const r of results) {
    let group = map.get(r.distrito);
    if (!group) {
      group = {
        distritoId: r.distrito,
        bairro: r.distritoBairro,
        distanciaKm: r.distanciaKm,
        comEstoque: 0,
        baixo: 0,
        data: [],
      };
      map.set(r.distrito, group);
    }
    group.data.push(r);
    if (r.status !== 'indisponivel') group.comEstoque += 1;
    if (r.status === 'baixo') group.baixo += 1;
  }

  const groups = [...map.values()];

  for (const g of groups) {
    g.data.sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || b.quantidade - a.quantidade);
  }

  return groups.sort((a, b) => {
    if (a.distanciaKm === null && b.distanciaKm === null) return a.distritoId - b.distritoId;
    if (a.distanciaKm === null) return 1;
    if (b.distanciaKm === null) return -1;
    return a.distanciaKm - b.distanciaKm;
  });
}

// Situação de cada um dos 8 distritos para o mapa (inclusive os sem nenhum resultado)
export function getDistrictAvailability(groups: DistrictGroup[]) {
  return distritosSanitarios.map((d) => {
    const g = groups.find((x) => x.distritoId === d.id);
    const disponiveis = g ? g.comEstoque - g.baixo : 0;
    const availability: DistrictAvailability =
      disponiveis > 0 ? 'com-estoque' : g && g.baixo > 0 ? 'so-baixo' : 'sem-resultado';

    return { ...d, availability, comEstoque: g?.comEstoque ?? 0, baixo: g?.baixo ?? 0 };
  });
}
