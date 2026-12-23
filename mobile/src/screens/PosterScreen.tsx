import React, { useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Undo2, Redo2, Plus, Type, Image as ImageIcon, Square, Circle as CircleIcon, Layers, Palette, Sparkles, Share2 } from 'lucide-react-native';
import { runTool, downloadOutput } from '../services/api';
import { COLORS } from '../constants/theme';
import { PrimaryButton, ScreenHeader } from '../components/ui';
import type { RunResult } from '../types';

type Layer = { type: string; text?: string; color?: string; x: number; y: number; w: number; h: number; fontSize?: number };

export default function PosterScreen() {
  const nav = useNavigation<any>();
  const [layers, setLayers] = useState<Layer[]>([]);
  const [background, setBackground] = useState('#111827');
  const [tab, setTab] = useState('ADD LAYERS');
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);

  const add = (type: string) => {
    const base: Layer = { type, x: 40 + (layers.length % 3) * 40, y: 80 + layers.length * 100, w: 500, h: 80, color: '#FFFFFF' };
    if (type === 'text') setLayers((p) => [...p, { ...base, text: 'YOUR TEXT', fontSize: 42 }]);
    else if (type === 'circle') setLayers((p) => [...p, { ...base, w: 160, h: 160 }]);
    else setLayers((p) => [...p, base]);
  };

  const save = async () => {
    setBusy(true);
    try { setResult(await runTool('poster-editor', { layers: JSON.stringify(layers), background })); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Poster Editor" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.toolbar}>
          <TouchableOpacity style={styles.toolBtn}><Undo2 size={22} color="#9CA3AF" /></TouchableOpacity>
          <TouchableOpacity style={styles.toolBtn}><Redo2 size={22} color="#9CA3AF" /></TouchableOpacity>
        </View>
        <View style={[styles.canvas, { backgroundColor: background }]}>
          {layers.map((l, i) => (
            <View key={i} style={{ position: 'absolute', left: l.x, top: l.y, width: l.w, height: l.h, backgroundColor: l.type === 'text' ? 'transparent' : l.color, borderWidth: l.type === 'text' ? 0 : 1, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              {l.type === 'text' ? <Text style={{ color: l.color, fontSize: l.fontSize, fontWeight: '800' }}>{l.text}</Text> : null}
            </View>
          ))}
          <Text style={styles.hint}>Tap layer to select • Drag to position on canvas</Text>
        </View>

        <View style={styles.tabs}>
          {[['ADD LAYERS', Plus], ['Edit Layer', Sparkles], ['Background', Palette], ['Layers', Layers]].map(([label, Icon]: any) => (
            <TouchableOpacity key={label} style={[styles.tab, tab === label && styles.tabSelected]} onPress={() => setTab(label as string)}>
              <Icon size={15} color={tab === label ? COLORS.primary : '#6B7280'} /><Text style={[styles.tabText, tab === label && { color: COLORS.primary }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.panel}>
          {tab === 'ADD LAYERS' ? (
            <View style={styles.layerGrid}>
              {([['Type Text', Type], ['Add Photo', ImageIcon], ['Rectangle', Square], ['Rounded', Square], ['Circle', CircleIcon]] as const).map(([label, Icon]) => (
                <TouchableOpacity key={label} style={styles.layerBtn} onPress={() => add(label === 'Type Text' ? 'text' : label === 'Circle' ? 'circle' : label === 'Add Photo' ? 'image' : label === 'Rounded' ? 'rounded' : 'rectangle')}>
                  <Icon size={24} color={COLORS.primary} /><Text style={styles.layerLabel}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
          {tab === 'Background' ? (
            <View style={styles.colors}>
              {['#111827', '#FFFFFF', '#B91C1C', '#1D4ED8', '#14532D', '#FACC15'].map((c) => (
                <TouchableOpacity key={c} style={[styles.colorDot, { backgroundColor: c }, background === c && { borderWidth: 3, borderColor: COLORS.primary }]} onPress={() => setBackground(c)} />
              ))}
            </View>
          ) : null}
          {tab === 'Layers' ? (
            <View>{layers.length ? layers.map((l, i) => <Text key={i} style={styles.layerItem}>{i + 1}. {l.type}</Text>) : <Text style={styles.layerItem}>No layers yet</Text>}</View>
          ) : null}
          {tab === 'Edit Layer' ? <Text style={styles.layerItem}>Select a layer on the canvas to edit it.</Text> : null}
        </View>

        <PrimaryButton label="Save Poster" onPress={save} loading={busy} />
        {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download Poster" /> : null}
      </ScrollView>
    </View>
  );
}

function ResultView({ outputs, result, downloadLabel }: { outputs: any[]; result: any; downloadLabel: string }) {
  return (
    <View style={styles.resultCard}>
      <Text style={styles.resultTitle}>Poster ready</Text>
      {outputs.map((o) => <TouchableOpacity key={o.url} style={styles.download} onPress={() => downloadOutput(o)}><Share2 size={16} color="#fff" /><Text style={styles.downloadText}>{downloadLabel} · {o.name}</Text></TouchableOpacity>)}
      {result ? <Text style={styles.layerItem}>{JSON.stringify(result)}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', padding: 12, gap: 10 },
  toolBtn: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  canvas: { height: 360, marginHorizontal: 16, borderRadius: 18, padding: 12, overflow: 'hidden' },
  hint: { color: 'rgba(255,255,255,0.6)', fontSize: 11, position: 'absolute', bottom: 12, alignSelf: 'center' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingTop: 16, gap: 6 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff' },
  tabSelected: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: '#6B7280' },
  panel: { backgroundColor: '#fff', borderRadius: 16, margin: 16, padding: 16, minHeight: 130 },
  layerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  layerBtn: { width: '28%', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12 },
  layerLabel: { fontSize: 11, marginTop: 6, color: '#374151' },
  colors: { flexDirection: 'row', gap: 12 },
  colorDot: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB' },
  layerItem: { fontSize: 13, color: '#374151', paddingVertical: 4 },
  resultCard: { backgroundColor: '#fff', borderRadius: 16, margin: 16, padding: 16 },
  resultTitle: { fontWeight: '800', fontSize: 16, marginBottom: 10 },
  download: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 10, padding: 12 },
  downloadText: { color: '#fff', fontWeight: '700' },
});
