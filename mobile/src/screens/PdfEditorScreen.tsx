import React, { useState } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FileText } from 'lucide-react-native';
import { pickPdf } from '../services/picker';
import { runTool } from '../services/api';
import { COLORS, RADIUS } from '../constants/theme';
import { Card, Chip, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, TextInputField } from '../components/ui';
import type { PickedFile, RunResult } from '../types';

export default function PdfEditorScreen() {
  const nav = useNavigation<any>();
  const [file, setFile] = useState<PickedFile | null>(null);
  const [texts, setTexts] = useState([{ text: '', x: '50', y: '60', size: '14' }]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!file) { setError('Please select a PDF file'); return; }
    setBusy(true); setError('');
    try {
      setResult(await runTool('pdf-editor', { edits: JSON.stringify({ texts: texts.filter((t) => t.text) }) }, { pdf: [file] }));
    } catch (e: any) { setError(e?.message || 'Failed'); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="PDF Editor" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Card style={styles.hero}>
          <View style={styles.iconBox}><FileText size={38} color={COLORS.primary} /></View>
          <PageTitle>PDF Editor</PageTitle>
          <Text style={styles.sub}>Add text, images, shapes, signatures, highlights and annotations to your PDF</Text>
          <PrimaryButton label="Select PDF File" onPress={async () => setFile(await pickPdf())} />
          {file ? <Text style={styles.picked}>{file.name}</Text> : null}
        </Card>

        <Card>
          <PageTitle align="left" style={styles.formTitle}>Annotations</PageTitle>
          {texts.map((t, i) => (
            <View key={i} style={styles.textBlock}>
              <Label>Text {i + 1}</Label>
              <TextInputField value={t.text} onChangeText={(v) => setTexts((p) => p.map((x, j) => j === i ? { ...x, text: v } : x))} placeholder="Text to draw on PDF" />
              <View style={styles.row}>
                <View style={styles.cell}><Label>X</Label><TextInputField value={t.x} onChangeText={(v) => setTexts((p) => p.map((x, j) => j === i ? { ...x, x: v } : x))} keyboardType="numeric" /></View>
                <View style={styles.cell}><Label>Y</Label><TextInputField value={t.y} onChangeText={(v) => setTexts((p) => p.map((x, j) => j === i ? { ...x, y: v } : x))} keyboardType="numeric" /></View>
                <View style={styles.cell}><Label>Size</Label><TextInputField value={t.size} onChangeText={(v) => setTexts((p) => p.map((x, j) => j === i ? { ...x, size: v } : x))} keyboardType="numeric" /></View>
              </View>
            </View>
          ))}
          <Chip label="+ Add text" onPress={() => setTexts((p) => [...p, { text: '', x: '50', y: String(60 + p.length * 30), size: '14' }])} />
          <PrimaryButton label="Save Edited PDF" onPress={submit} loading={busy} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download PDF" /> : null}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 12, alignItems: 'center', paddingVertical: 26 },
  iconBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  sub: { color: COLORS.muted, textAlign: 'center', fontSize: 14, lineHeight: 20, marginBottom: 10 },
  picked: { color: COLORS.greenDark, marginTop: 10, fontSize: 13 },
  formTitle: { fontSize: 18 },
  textBlock: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  cell: { flex: 1 },
  error: { color: COLORS.red, marginTop: 10 },
});
