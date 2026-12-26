import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getCatalog, runTool } from '../services/api';
import { pickAnyImage, pickPdf } from '../services/picker';
import { COLORS } from '../constants/theme';
import { Card, Chip, Description, FileChooserRow, InfoCard, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, TextInputField, UploadBox } from '../components/ui';
import type { Field, PickedFile, RunResult, Tool } from '../types';

const FILE_ROW_TOOLS = new Set(['add-name-date', 'image-to-20kb', 'pdf-to-jpg', 'image-resizer', 'change-image-format', 'signature-resizer', 'mb-to-kb']);
const HIDE_DESCRIPTION = new Set(['add-name-date', 'image-to-20kb', 'image-resizer', 'mb-to-kb', 'change-image-format', 'signature-resizer']);

export default function ToolScreen() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const toolId = route.params?.toolId as string;
  const [tool, setTool] = useState<Tool | undefined>();
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, PickedFile[]>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState('');
  const [missing, setMissing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let alive = true;
    getCatalog().then((c) => {
      if (!alive) return;
      const found = c.tools.find((t) => t.id === toolId);
      setTool(found);
      const defaults: Record<string, string> = {};
      for (const f of found?.fields || []) if (f.default !== undefined) defaults[f.key] = String(f.default);
      setValues(defaults);
    });
    return () => { alive = false; };
  }, [toolId]);

  const fields = useMemo(() => tool?.fields || [], [tool]);
  const setValue = (k: string, v: string) => {
    setValues((p) => ({ ...p, [k]: v }));
    setMissing((p) => ({ ...p, [k]: false }));
  };

  const pick = async (f: Field) => {
    if (f.accept?.includes('pdf')) {
      const doc = await pickPdf();
      if (doc) setFiles((p) => ({ ...p, [f.key]: [doc] }));
      return;
    }
    const picked = await pickAnyImage(Boolean(f.multiple));
    if (picked.length) setFiles((p) => ({ ...p, [f.key]: f.multiple ? [...(p[f.key] || []), ...picked] : picked }));
  };

  const validate = () => {
    const bad: Record<string, boolean> = {};
    for (const f of fields) {
      if (f.required === false) continue;
      const filled = f.type === 'upload'
        ? (files[f.key]?.length || 0) > 0
        : String(values[f.key] ?? '').trim() !== '';
      if (!filled) bad[f.key] = true;
    }
    setMissing(bad);
    const first = fields.find((f) => bad[f.key]);
    if (first) {
      setError(`${first.label.replace(/:$/, '')} is required`);
      return false;
    }
    return true;
  };

  const submit = async () => {
    setError(''); setResult(null);
    if (!validate()) return;
    setBusy(true);
    try { setResult(await runTool(toolId, values, files)); }
    catch (e: any) { setError(e?.message || 'Something went wrong'); }
    finally { setBusy(false); }
  };

  if (!tool) return <View style={{ flex: 1, backgroundColor: COLORS.page }}><ScreenHeader title="Loading..." onBack={() => {}} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title={tool.title} onBack={() => nav.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <PageTitle align={tool.screenTitle.includes('140') || tool.screenTitle.includes('10KB') ? 'left' : 'center'}>{tool.screenTitle}</PageTitle>
        {tool.description && !HIDE_DESCRIPTION.has(tool.id) ? <Description>{tool.description}</Description> : null}
        {tool.accent ? <Text style={styles.accent}>{tool.accent}</Text> : null}
        {tool.requirement ? <Text style={styles.requirement}>{tool.requirement}</Text> : null}

        <Card>
          {fields.map((f) => {
            if (f.type === 'chips') {
              return (
                <View key={f.key} style={styles.block}>
                  <Label>{f.label}</Label>
                  <View style={styles.chipWrap}>
                    {(f.options || []).map((o) => (
                      <Chip key={o} label={o} selected={(values[f.key] || f.default) === o} onPress={() => setValue(f.key, o)} tone={tool.category === 'govt' ? 'orange' : 'purple'} />
                    ))}
                  </View>
                </View>
              );
            }
            if (f.type === 'upload') {
              const hasPdf = Boolean(f.accept?.includes('pdf'));
              const count = files[f.key]?.length || 0;
              const label = /^Selected Images \(\d+\)$/.test(f.label) ? `Selected Images (${count})` : f.label;
              const hint = count && /^No images selected/.test(f.hint || '') ? `${count} image${count > 1 ? 's' : ''} selected · Tap to add more` : f.hint;
              const name = files[f.key]?.map((x) => x.name).join(', ');
              const fileRow = hasPdf || FILE_ROW_TOOLS.has(tool.id);
              if (fileRow) {
                const uri = files[f.key]?.[0]?.uri;
                return (
                  <View key={f.key} style={styles.block}>
                    <FileChooserRow label={missing[f.key] ? `${label} (required)` : label} onPress={() => pick(f)} fileName={name} />
                    {!hasPdf ? (
                      <View style={styles.preview}>
                        <Text style={styles.previewLabel}>Original Image Preview:</Text>
                        {uri ? <Image source={{ uri }} style={styles.previewImg} resizeMode="contain" /> : <Text style={styles.noPreview}>No Preview</Text>}
                      </View>
                    ) : null}
                  </View>
                );
              }
              return <View key={f.key} style={styles.block}><UploadBox label={label} hint={missing[f.key] ? 'Please select a file first' : hint} onPress={() => pick(f)} fileName={name} tone={missing[f.key] ? 'red' : tool.category === 'govt' ? 'orange' : 'blue'} /></View>;
            }
            if (f.type === 'toggle') {
              const on = values[f.key] === 'true';
              return (
                <View key={f.key} style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>{f.label}</Text>
                  <TouchableOpacity onPress={() => setValue(f.key, on ? 'false' : 'true')} style={[styles.switch, { backgroundColor: on ? COLORS.green : '#D1D5DB' }]}>
                    <View style={[styles.knob, { left: on ? 24 : 2 }]} />
                  </TouchableOpacity>
                </View>
              );
            }
            return (
              <View key={f.key} style={styles.block}>
                <Label>{f.label}</Label>
                <TextInputField
                  value={values[f.key] || ''}
                  onChangeText={(v) => { setValue(f.key, v); setMissing((p) => ({ ...p, [f.key]: false })); }}
                  placeholder={f.placeholder}
                  keyboardType={f.type === 'number' ? 'numeric' : f.type === 'date' ? 'default' : 'default'}
                  multiline={f.type === 'textarea'}
                  hasError={Boolean(missing[f.key])}
                />
              </View>
            );
          })}

          <PrimaryButton
            label={tool.action.label}
            onPress={submit}
            loading={busy}
            color={tool.id === 'image-to-20kb' ? COLORS.red : tool.id === 'add-name-date' ? COLORS.green : COLORS.primary}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel={tool.action.downloadLabel || 'Download'} /> : null}
        </Card>

        {tool.info ? <InfoCard title={tool.info.title} footer={tool.info.footer} /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  accent: { color: COLORS.red, fontWeight: '800', fontSize: 16, textAlign: 'center', paddingHorizontal: 16, marginBottom: 8 },
  requirement: { color: COLORS.orange, fontWeight: '800', fontSize: 15, backgroundColor: '#FFFBEB', padding: 12, borderRadius: 10, marginHorizontal: 16, marginBottom: 10 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  toggleLabel: { fontSize: 15, color: '#374151' },
  switch: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  knob: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  error: { color: COLORS.red, marginTop: 10, fontSize: 14 },
  preview: { borderWidth: 1.5, borderColor: '#111827', borderRadius: 12, height: 210, alignItems: 'center', justifyContent: 'center', padding: 12, marginBottom: 12 },
  previewLabel: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  previewImg: { width: '100%', height: 150 },
  noPreview: { color: '#9CA3AF', fontSize: 15 },
});
