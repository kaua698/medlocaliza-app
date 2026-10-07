import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { fonts, theme } from '@/constants/theme';
import { getDistanceKm, formatDistance } from '@/services/location';
import type { DistrictAvailability, getDistrictAvailability } from '@/services/grouping';
import type { Coords } from '@/types';

import { Button } from './ui/Button';
import { DistrictBadge } from './ui/DistrictBadge';

type District = ReturnType<typeof getDistrictAvailability>[number];

type Props = {
  districts: District[];
  location: Coords | null;
  onShowDistrict: (distritoId: number) => void;
};

const COLORS: Record<DistrictAvailability, { fill: string; pin: string }> = {
  'com-estoque': { fill: theme.statusAvailable, pin: theme.statusAvailableText },
  'so-baixo': { fill: theme.statusLow, pin: '#B87818' },
  'sem-resultado': { fill: '#A9B8B2', pin: '#7D8C86' },
};

// Raio do círculo de cada distrito no mapa (região aproximada, em metros)
const REGION_RADIUS_M = 1300;

function buildHtml(districts: District[], location: Coords | null, selectedId: number) {
  const data = districts.map((d) => ({
    id: d.id,
    lat: d.latitude,
    lon: d.longitude,
    fill: COLORS[d.availability].fill,
    pin: COLORS[d.availability].pin,
  }));

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
html,body,#map{margin:0;height:100%;background:#E7F1EC}
.pin{width:30px;height:30px;border-radius:50%;color:#fff;font:500 13px monospace;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.pin.sel{box-shadow:0 0 0 4px #fff}
</style>
</head>
<body><div id="map"></div>
<script>
var districts = ${JSON.stringify(data)};
var user = ${JSON.stringify(location)};
var map = L.map('map', { zoomControl: false, attributionControl: true });
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
var layers = {};
var selected = ${selectedId};
function pinIcon(d, sel) {
  return L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15],
    html: '<div class="pin' + (sel ? ' sel' : '') + '" style="background:' + d.pin + '">' + d.id + '</div>' });
}
function pick(id) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(String(id)); }
districts.forEach(function (d) {
  var circle = L.circle([d.lat, d.lon], { radius: ${REGION_RADIUS_M}, color: d.fill, weight: d.id === selected ? 2 : 1,
    dashArray: d.id === selected ? null : '4 4', fillColor: d.fill, fillOpacity: 0.16 }).addTo(map);
  var marker = L.marker([d.lat, d.lon], { icon: pinIcon(d, d.id === selected) }).addTo(map);
  circle.on('click', function () { pick(d.id); });
  marker.on('click', function () { pick(d.id); });
  layers[d.id] = { circle: circle, marker: marker, d: d };
});
if (user) {
  L.circleMarker([user.latitude, user.longitude], { radius: 8, color: '#fff', weight: 3, fillColor: '#2F6FE4', fillOpacity: 1 }).addTo(map);
}
var bounds = L.latLngBounds(districts.map(function (d) { return [d.lat, d.lon]; }));
if (user) bounds.extend([user.latitude, user.longitude]);
map.fitBounds(bounds.pad(0.15));
window.selectDistrict = function (id) {
  Object.keys(layers).forEach(function (k) {
    var l = layers[k], sel = Number(k) === id;
    l.circle.setStyle({ weight: sel ? 2 : 1, dashArray: sel ? null : '4 4' });
    l.marker.setIcon(pinIcon(l.d, sel));
  });
};
</script>
</body>
</html>`;
}

// Mapa de regiões: um círculo por distrito sanitário, colorido pela disponibilidade
export function RegionMap({ districts, location, onShowDistrict }: Props) {
  const webRef = useRef<WebView>(null);

  // Começa no distrito mais perto que tem o medicamento; senão, no primeiro
  const initialId = useMemo(() => {
    const comResultado = districts.filter((d) => d.availability !== 'sem-resultado');
    const pool = comResultado.length ? comResultado : districts;
    if (!location) return pool[0].id;
    return [...pool].sort(
      (a, b) =>
        getDistanceKm(location.latitude, location.longitude, a.latitude, a.longitude) -
        getDistanceKm(location.latitude, location.longitude, b.latitude, b.longitude),
    )[0].id;
  }, [districts, location]);

  const [selectedId, setSelectedId] = useState(initialId);

  // O HTML é montado uma vez; a troca de seleção é aplicada via JavaScript, sem recarregar o mapa
  const html = useMemo(() => buildHtml(districts, location, initialId), [districts, location, initialId]);

  useEffect(() => {
    webRef.current?.injectJavaScript(`window.selectDistrict && window.selectDistrict(${selectedId}); true;`);
  }, [selectedId]);

  const sel = districts.find((d) => d.id === selectedId) ?? districts[0];
  const total = sel.comEstoque;
  const resumo =
    total === 0
      ? 'Nenhuma unidade deste distrito tem o medicamento agora.'
      : `${total} ${total === 1 ? 'unidade' : 'unidades'} com o medicamento${
          sel.baixo > 0 ? ` · ${sel.baixo} com estoque baixo` : ''
        }.`;
  const distancia = location
    ? `≈ ${formatDistance(getDistanceKm(location.latitude, location.longitude, sel.latitude, sel.longitude))}`
    : null;

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        source={{ html }}
        originWhitelist={['*']}
        onMessage={(e: WebViewMessageEvent) => setSelectedId(Number(e.nativeEvent.data))}
        style={styles.map}
      />

      <View style={styles.legend} pointerEvents="none">
        {(
          [
            ['com-estoque', 'Com estoque'],
            ['so-baixo', 'Só estoque baixo'],
            ['sem-resultado', 'Sem resultados'],
          ] as const
        ).map(([key, label]) => (
          <View key={key} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: COLORS[key].fill }]} />
            <Text style={styles.legendText}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.sheetHeader}>
          <DistrictBadge id={sel.id} />
          <Text style={styles.sheetTitle}>{sel.bairro}</Text>
          {distancia ? <Text style={styles.sheetDistance}>{distancia}</Text> : null}
        </View>
        <Text style={styles.sheetText}>{resumo}</Text>
        {total > 0 ? <Button label="Ver unidades deste distrito" onPress={() => onShowDistrict(sel.id)} /> : null}
        <Text style={styles.note}>O círculo marca a região aproximada do distrito, não o endereço da farmácia.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1, backgroundColor: '#E7F1EC' },
  legend: {
    position: 'absolute',
    left: 16,
    top: 16,
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontFamily: fonts.body, fontSize: 11, color: theme.textMuted },
  sheet: {
    marginTop: -24,
    backgroundColor: theme.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 12,
    shadowColor: '#042820',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -6 },
    elevation: 8,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: theme.border, alignSelf: 'center' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { flex: 1, fontFamily: fonts.heading, fontSize: 17, color: theme.textPrimary },
  sheetDistance: { fontFamily: fonts.body, fontSize: 13, color: theme.textSecondary },
  sheetText: { fontFamily: fonts.body, fontSize: 14, color: theme.textMuted },
  note: { fontFamily: fonts.body, fontSize: 11, color: theme.textSecondary, textAlign: 'center' },
});
