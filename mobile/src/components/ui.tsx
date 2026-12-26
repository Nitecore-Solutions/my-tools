import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, Image, ScrollView, ActivityIndicator, StyleSheet, Platform, StatusBar,
} from 'react-native';
import { ArrowLeft, Sparkles, Image as ImageIcon, FileText, Award, Settings2, CloudUpload, Download, Check } from 'lucide-react-native';
import { COLORS, RADIUS } from '../constants/theme';
import type { Field, Output, Tool } from '../types';

const PREVIEWS: Record<string, any> = {
  'add-name-date.png': require('../../assets/tools/add-name-date.png'),
  'photo-signature-joiner.png': require('../../assets/tools/photo-signature-joiner.png'),
  'image-to-pdf.png': require('../../assets/tools/image-to-pdf.png'),
  'age-calculator.png': require('../../assets/tools/age-calculator.png'),
};

const ICONS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  sparkles: Sparkles, image: ImageIcon, file: FileText, award: Award, settings: Settings2,
};

export function ScreenHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={styles.back}>
        <ArrowLeft size={26} color="#fff" strokeWidth={2.6} />
      </TouchableOpacity>
      <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

export function HomeHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={[styles.header, { minHeight: subtitle ? 150 : 110 }]}>
      <Text style={styles.headerTitleBig}>{title}</Text>
      {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function PageTitle({ children, align = 'center', color, style }: { children: React.ReactNode; align?: 'center' | 'left'; color?: string; style?: any }) {
  return <Text style={[styles.pageTitle, { textAlign: align, color: color || COLORS.text }, style]}>{children}</Text>;
}

export function Description({ children }: { children: React.ReactNode }) {
  return <Text style={styles.description}>{children}</Text>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function TextInputField({ value, onChangeText, placeholder, keyboardType, multiline, hasError }: {
  value: string; onChangeText: (v: string) => void; placeholder?: string; keyboardType?: any; multiline?: boolean; hasError?: boolean;
}) {
  return (
    <TextInput
      style={[styles.input, multiline && { height: 96, textAlignVertical: 'top' }, hasError && { borderColor: COLORS.red }]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#9CA3AF"
      keyboardType={keyboardType}
      multiline={multiline}
    />
  );
}

export function Chip({ label, selected, onPress, tone = 'purple' }: {
  label: string; selected?: boolean; onPress: () => void; tone?: 'purple' | 'blue' | 'orange' | 'green';
}) {
  const active = {
    purple: { bg: COLORS.primary, border: COLORS.primary, text: '#fff' },
    blue: { bg: COLORS.blue, border: COLORS.blue, text: '#fff' },
    orange: { bg: COLORS.orange, border: COLORS.orange, text: '#fff' },
    green: { bg: COLORS.green, border: COLORS.green, text: '#fff' },
  }[tone];
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? active.bg : '#fff', borderColor: selected ? active.border : COLORS.border }]}
    >
      <Text style={[styles.chipText, { color: selected ? active.text : COLORS.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function HindiChip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.hindiChip, { backgroundColor: selected ? COLORS.blue : '#fff' }]}>
      <Text style={[styles.hindiText, { color: selected ? '#fff' : COLORS.blue }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function PrimaryButton({ label, onPress, loading, disabled, color = COLORS.primary, style }: {
  label: string; onPress: () => void; loading?: boolean; disabled?: boolean; color?: string; style?: any;
}) {
  const off = disabled || loading;
  return (
    <TouchableOpacity
      disabled={off}
      onPress={onPress}
      style={[styles.button, { backgroundColor: off ? COLORS.disabled : color }, style]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{label}</Text>}
    </TouchableOpacity>
  );
}

export function UploadBox({ label, hint, onPress, fileName, tone = 'blue' }: {
  label: string; hint?: string; onPress: () => void; fileName?: string; tone?: 'blue' | 'red' | 'teal' | 'orange' | 'gray';
}) {
  const border = { blue: '#93C5FD', red: '#FCA5A5', teal: '#5EEAD4', orange: '#FCD34D', gray: '#D1D5DB' }[tone];
  const text = { blue: COLORS.blue, red: COLORS.red, teal: COLORS.teal, orange: COLORS.orange, gray: COLORS.muted }[tone];
  return (
    <View>
      <Label>{label}</Label>
      <TouchableOpacity onPress={onPress} style={[styles.upload, { borderColor: border }]}>
        <View style={[styles.uploadIcon, { backgroundColor: tone === 'red' ? '#FEF2F2' : '#EFF6FF' }]}>
          <CloudUpload size={34} color={text} />
        </View>
        <Text style={[styles.uploadText, { color: text }]}>{fileName || 'Tap to select an image'}</Text>
        {hint ? <Text style={styles.uploadHint}>{hint}</Text> : null}
      </TouchableOpacity>
    </View>
  );
}

export function FileChooserRow({ label, onPress, fileName }: { label: string; onPress: () => void; fileName?: string }) {
  return (
    <View>
      <Label>{label}</Label>
      <TouchableOpacity onPress={onPress} style={styles.fileRow}>
        <View style={styles.chooseBtn}><Text style={styles.chooseText}>Choose file</Text></View>
        <Text numberOfLines={1} style={styles.fileName}>{fileName || 'No file chosen'}</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ToolCard({ tool, onPress }: { tool: Tool; onPress: () => void }) {
  const preview = tool.preview ? PREVIEWS[tool.preview] : null;
  return (
    <TouchableOpacity onPress={onPress} style={styles.toolCard} activeOpacity={0.85}>
      <Text style={styles.toolTitle}>{tool.title}</Text>
      <View style={[styles.previewBox, { backgroundColor: tool.color || '#EEF2FF' }]}>
        {preview ? (
          <Image source={preview} style={styles.previewImage} resizeMode="contain" />
        ) : (
          <View style={styles.fallbackPreview}>
            <Text style={[styles.fallbackEmoji, { color: tool.color === '#FEF2F2' ? '#DC2626' : COLORS.primary }]}>
              {tool.icon === 'pen' ? '✍' : tool.icon === 'user' ? '👤' : tool.icon === 'file-text' ? '📄' : tool.icon === 'heart' ? '💗' : tool.icon === 'calendar' ? '📅' : tool.icon === 'keyboard' ? '⌨' : tool.icon === 'id-card' ? '🪪' : tool.icon === 'compress' ? '📉' : '🖼'}
            </Text>
            <Text style={styles.fallbackLabel}>{tool.title}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export function CategoryIcon({ name, size = 18, color = COLORS.text }: { name: string; size?: number; color?: string }) {
  const C = ICONS[name] || Sparkles;
  return <C size={size} color={color} />;
}

export function SectionDivider({ label }: { label: string }) {
  return (
    <View style={styles.dividerWrap}>
      <Text style={styles.dividerText}>{label}</Text>
    </View>
  );
}

export function Steps({ steps, active }: { steps: string[]; active: number }) {
  return (
    <ScrollView horizontal contentContainerStyle={styles.steps} showsHorizontalScrollIndicator={false}>
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <View style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: i <= active ? COLORS.primary : '#D1D5DB' }]}>
              <Text style={styles.stepNum}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, { color: i <= active ? COLORS.primary : COLORS.muted }]}>{s}</Text>
          </View>
          {i < steps.length - 1 ? <View style={styles.stepLine} /> : null}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

export function InfoCard({ title, footer }: { title?: string; footer?: string }) {
  return (
    <Card style={{ marginTop: 18, padding: 18 }}>
      {title ? <Text style={styles.infoTitle}>{title}</Text> : null}
      <View style={styles.infoRow}>
        <View style={styles.infoBox}><Text style={styles.infoSmall}>Original Photo</Text></View>
        <Text style={styles.infoArrow}>→</Text>
        <View style={styles.infoBox}><Text style={styles.infoSmall}>Result Photo</Text></View>
      </View>
      {footer ? <Text style={styles.infoFooter}>{footer}</Text> : null}
    </Card>
  );
}

export function ResultView({ outputs, result, downloadLabel = 'Download' }: {
  outputs: Output[]; result: Record<string, unknown> | null; downloadLabel?: string;
}) {
  const [saving, setSaving] = useState(false);
  const save = async (o: Output) => {
    setSaving(true);
    try { await require('../services/api').downloadOutput(o); }
    finally { setSaving(false); }
  };
  if (result) {
    return (
      <Card style={{ marginTop: 16, padding: 16 }}>
        <Text style={styles.resultTitle}>Result</Text>
        {Object.entries(result).map(([k, v]) => (
          <Text key={k} style={styles.resultRow}>{k.replace(/([A-Z])/g, ' $1')}: {String(v)}</Text>
        ))}
      </Card>
    );
  }
  if (!outputs.length) return null;
  const imageOutputs = outputs.filter((o) => /image\//.test(o.mime));
  return (
    <Card style={{ marginTop: 16, padding: 14 }}>
      <Text style={styles.resultTitle}>Your file is ready</Text>
      {imageOutputs[0] ? <Image source={{ uri: imageOutputs[0].url }} style={styles.resultImage} resizeMode="contain" /> : null}
      {outputs.map((o) => (
        <TouchableOpacity
          key={o.url}
          disabled={saving}
          style={[styles.downloadBtn, { marginTop: 10 }, saving && { opacity: 0.6 }]}
          onPress={() => save(o)}
        >
          <Download size={18} color="#fff" />
          <Text style={styles.buttonText}>{saving ? 'Saving…' : `${downloadLabel} · ${o.name}`}</Text>
        </TouchableOpacity>
      ))}
      <View style={styles.doneRow}><Check size={16} color={COLORS.greenDark} /><Text style={styles.doneText}>Job completed</Text></View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 14 : 52,
    paddingBottom: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: Platform.OS === 'android' ? 92 : 110,
  },
  back: { marginRight: 14, padding: 4 },
  headerTitle: { color: '#fff', fontSize: 21, fontWeight: '800', flexShrink: 1 },
  headerTitleBig: { color: '#fff', fontSize: 27, fontWeight: '800' },
  headerSubtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 },
  pageTitle: { fontSize: 23, fontWeight: '800', marginVertical: 18, paddingHorizontal: 16 },
  description: { fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 21, paddingHorizontal: 24, marginBottom: 8 },
  card: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: 18, marginHorizontal: 16, marginBottom: 16, shadowColor: '#0F172A', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3, borderWidth: 1, borderColor: '#F1F5F9' },
  label: { fontSize: 15, color: '#374151', marginBottom: 8, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#D6DEE9', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text, backgroundColor: '#fff', minHeight: 48 },
  chip: { borderWidth: 1.5, borderRadius: RADIUS.pill, paddingHorizontal: 16, paddingVertical: 9, marginRight: 8, marginBottom: 8 },
  chipText: { fontSize: 14, fontWeight: '600' },
  hindiChip: { borderWidth: 1.5, borderColor: COLORS.blue, borderRadius: RADIUS.pill, paddingHorizontal: 16, paddingVertical: 9, marginRight: 8 },
  hindiText: { fontSize: 14, fontWeight: '600' },
  button: { borderRadius: 12, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  upload: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 16, padding: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFF', marginBottom: 12 },
  uploadIcon: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  uploadText: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
  uploadHint: { fontSize: 12, color: COLORS.muted, marginTop: 5, textAlign: 'center' },
  fileRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D6DEE9', borderRadius: 12, overflow: 'hidden', marginBottom: 12 },
  chooseBtn: { backgroundColor: '#EFF2F8', paddingVertical: 14, paddingHorizontal: 16, borderRightWidth: 1, borderRightColor: '#D6DEE9' },
  chooseText: { fontSize: 15, color: '#374151' },
  fileName: { flex: 1, paddingHorizontal: 12, color: '#6B7280', fontSize: 14 },
  toolCard: { width: '46%', backgroundColor: '#fff', borderRadius: 20, padding: 12, marginBottom: 16, shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4, borderWidth: 1, borderColor: '#EEF1F6' },
  toolTitle: { textAlign: 'center', fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 10, minHeight: 40 },
  previewBox: { height: 170, borderRadius: 14, borderWidth: 1, borderColor: '#E9EDF5', overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%' },
  fallbackPreview: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 10 },
  fallbackEmoji: { fontSize: 46, marginBottom: 8 },
  fallbackLabel: { fontSize: 12, color: '#64748B', textAlign: 'center' },
  dividerWrap: { marginHorizontal: 16, marginVertical: 12, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 10, alignItems: 'center' },
  dividerText: { color: COLORS.red, fontWeight: '800', fontSize: 15 },
  steps: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  stepItem: { alignItems: 'center', width: 62 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNum: { color: '#fff', fontSize: 13, fontWeight: '800' },
  stepLabel: { fontSize: 11, marginTop: 4 },
  stepLine: { height: 2, width: 18, backgroundColor: '#D1D5DB' },
  infoTitle: { color: COLORS.red, fontWeight: '800', textAlign: 'center', marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  infoBox: { width: 110, height: 90, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  infoSmall: { fontSize: 12, color: '#6B7280' },
  infoArrow: { fontSize: 22, color: '#9CA3AF' },
  infoFooter: { textAlign: 'center', color: '#94A3B8', fontSize: 12, marginTop: 16, letterSpacing: 1 },
  resultTitle: { fontSize: 17, fontWeight: '800', marginBottom: 10 },
  resultRow: { fontSize: 14, color: '#374151', paddingVertical: 3 },
  resultImage: { width: '100%', height: 260, borderRadius: 12, backgroundColor: '#F8FAFC' },
  downloadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.green, borderRadius: 12, paddingVertical: 14, gap: 8 },
  doneRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, gap: 6 },
  doneText: { color: COLORS.greenDark, fontSize: 13, fontWeight: '600' },
});
