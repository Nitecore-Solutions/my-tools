import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getExtras, runTool } from '../services/api';
import { pickAnyImage } from '../services/picker';
import { COLORS } from '../constants/theme';
import { Card, Label, PrimaryButton, ResultView, ScreenHeader, TextInputField } from '../components/ui';
import type { Extras, PickedFile, RunResult } from '../types';

const FIELDS = [
  ['schoolName', 'School/College Name'], ['place', 'Place/Address'], ['session', 'Session'],
  ['idNumber', 'ID Number'], ['name', 'Student Name'], ['fatherName', 'Father Name'],
  ['className', 'Class / Course'], ['dob', 'DOB'], ['phone', 'Phone'], ['validUntil', 'Valid Until'], ['address', 'Address'],
];

const THEMES: Record<string, { bg: string; header: string; accent: string; text: string }> = {
  'College': { bg: '#fff', header: '#B91C1C', accent: '#FDE68A', text: '#B91C1C' },
  'Sch Blue': { bg: '#fff', header: '#1D4ED8', accent: '#DBEAFE', text: '#1D4ED8' },
  'Sch Green': { bg: '#F7FEE7', header: '#14532D', accent: '#FDE68A', text: '#B91C1C' },
  'Inter Blue': { bg: '#0F172A', header: '#1E3A8A', accent: '#FDE68A', text: '#FCA5A5' },
  'Press ID': { bg: '#B91C1C', header: '#991B1B', accent: '#FDE68A', text: '#fff' },
};

export default function IdCardScreen() {
  const nav = useNavigation<any>();
  const [extras, setExtras] = useState<Extras | null>(null);
  const [template, setTemplate] = useState('College');
  const [v, setV] = useState<Record<string, string>>({
    schoolName: 'JAYPURIYA PUBLIC SCHOOL', place: 'Babirpur Chauraha, Varanasi', session: '2025-26',
    idNumber: 'S004', name: 'SUMIT KUMAR', fatherName: 'Sandeep Singh', className: '6 - B',
    dob: '12/12/2014', phone: '+91 9900012345', validUntil: 'JUNE 2029', address: 'Varanasi, UP',
  });
  const [photo, setPhoto] = useState<PickedFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  useEffect(() => { getExtras().then(setExtras); }, []);
  const set = (k: string, x: string) => setV((p) => ({ ...p, [k]: x }));
  const t = THEMES[template] || THEMES.College;

  const submit = async () => {
    setBusy(true);
    try { setResult(await runTool('online-id-card-maker', { template, data: JSON.stringify(v) }, photo ? { photo: [photo] } : {})); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Online ID Card Maker" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {(extras?.idCardTemplates || []).map((tpl) => (
            <TouchableOpacity key={tpl} style={[styles.tab, template === tpl && { backgroundColor: COLORS.primary }]} onPress={() => setTemplate(tpl)}>
              <Text style={[styles.tabText, template === tpl && { color: '#fff' }]}>{tpl}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Card>
          <Label>Live Card Preview</Label>
          <View style={[styles.cardPreview, { backgroundColor: t.bg, borderColor: t.header }]}>
            <View style={[styles.cardHead, { backgroundColor: t.header }]}>
              <Text style={styles.cardInstitute}>{v.schoolName || 'INSTITUTE'}</Text>
              <Text style={[styles.cardPlace, { color: t.accent }]}>{v.place}</Text>
            </View>
            <View style={[styles.avatar, { backgroundColor: t.accent, borderColor: t.header }]}>
              <Text style={[styles.avatarText, { color: t.text }]}>{(v.name || 'S')[0]}</Text>
            </View>
            <Text style={[styles.cardName, { color: t.text }]}>{v.name}</Text>
            <Text style={[styles.cardRow, { color: t.text }]}>Father Name : {v.fatherName}</Text>
            <Text style={[styles.cardRow, { color: t.text }]}>Class : {v.className}</Text>
            <Text style={[styles.cardRow, { color: t.text }]}>DOB : {v.dob}</Text>
            <Text style={[styles.cardRow, { color: t.text }]}>Phone : {v.phone}</Text>
            <View style={styles.cardFooter}><Text style={[styles.cardFootText, { color: t.text }]}>ID NO.: {v.idNumber}</Text><Text style={[styles.cardFootText, { color: t.text }]}>SESSION {v.session}</Text></View>
          </View>
        </Card>

        <Card>
          <Label>Fill Details</Label>
          {FIELDS.map(([k, label]) => (
            <View style={styles.field} key={k}>
              <Label>{label}</Label>
              <TextInputField value={v[k] || ''} onChangeText={(x) => set(k, x)} placeholder={label} />
            </View>
          ))}
          <TouchableOpacity style={styles.upload} onPress={async () => { const p = await pickAnyImage(); if (p[0]) setPhoto(p[0]); }}>
            <Text style={styles.uploadText}>↑  Upload Student Photo</Text>
          </TouchableOpacity>
          <PrimaryButton label="Download ID Card" onPress={submit} loading={busy} />
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download ID Card" /> : null}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12 },
  tab: { borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 16, paddingVertical: 9, marginRight: 8 },
  tabText: { color: '#374151', fontWeight: '700', fontSize: 13 },
  field: { marginBottom: 6 },
  cardPreview: { borderWidth: 3, borderRadius: 18, padding: 14, marginTop: 8 },
  cardHead: { borderRadius: 10, padding: 12, alignItems: 'center' },
  cardInstitute: { color: '#fff', fontWeight: '800', fontSize: 15, textAlign: 'center' },
  cardPlace: { fontSize: 11, marginTop: 2 },
  avatar: { width: 76, height: 76, borderRadius: 38, alignSelf: 'center', borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  avatarText: { fontSize: 34, fontWeight: '800' },
  cardName: { textAlign: 'center', fontWeight: '800', fontSize: 20, marginBottom: 8 },
  cardRow: { fontSize: 12, paddingVertical: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, borderTopWidth: 1, borderTopColor: '#E5E7EB', paddingTop: 8 },
  cardFootText: { fontSize: 11, fontWeight: '700' },
  upload: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#D1D5DB', borderRadius: 12, padding: 16, alignItems: 'center', marginVertical: 12 },
  uploadText: { color: COLORS.muted, fontSize: 14 },
});
