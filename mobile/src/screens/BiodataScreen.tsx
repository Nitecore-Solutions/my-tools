import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Heart, ChevronDown, Image as ImageIcon } from 'lucide-react-native';
import { getExtras, runTool } from '../services/api';
import { pickAnyImage } from '../services/picker';
import { COLORS } from '../constants/theme';
import { Card, Description, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, TextInputField } from '../components/ui';
import type { Extras, PickedFile, RunResult } from '../types';

const HEADER_FIELDS = [
  ['leftHeader', 'LEFT HEADER', 'Shree Ganesh'],
  ['rightHeader', 'RIGHT HEADER', 'Bio Data'],
];
const PERSONAL = [
  ['fullName', "Full Name *", "Enter candidate's full name"], ['dob', 'Date of Birth', 'DD/MM/YYYY'],
  ['timeOfBirth', 'Time of Birth', 'HH:MM AM/PM'], ['placeOfBirth', 'Place of Birth', 'City, State'],
  ['gotra', 'Gotra', 'Enter gotra'], ['hobbies', 'Hobbies', 'Reading, Cooking, Travel...'],
  ['complexion', 'Complexion', 'Select Complexion'], ['height', 'Height', 'Select Height'],
  ['religion', 'Religion / Caste', 'e.g. Hindu / Brahmin'], ['education', 'Education', 'e.g. B.Tech, MBA...'],
  ['occupation', 'Job / Occupation', 'e.g. Software Engineer'],
];
const FAMILY = [
  ['grandfatherName', "Grandfather's Name"], ['grandfatherOccupation', "Grandfather's Occupation"],
  ['grandmotherName', "Grandmother's Name"], ['grandmotherOccupation', "Grandmother's Occupation"],
  ['fatherName', "Father's Name"], ['fatherOccupation', "Father's Occupation"],
  ['motherName', "Mother's Name"], ['motherOccupation', "Mother's Occupation"],
];
const CONTACT = [['phone', 'Contact Number', '+91 XXXXX XXXXX'], ['email', 'Email ID', 'email@example.com'], ['address', 'Address', 'Full address...']];

type Section = 'personal' | 'family' | 'contact' | 'photos';

export default function BiodataScreen() {
  const nav = useNavigation<any>();
  const [extras, setExtras] = useState<Extras | null>(null);
  const [template, setTemplate] = useState('Bio Data 1');
  const [icon, setIcon] = useState('Dharma Wheel');
  const [showIcons, setShowIcons] = useState(false);
  const [open, setOpen] = useState<Record<Section, boolean>>({ personal: true, family: false, contact: false, photos: false });
  const [v, setV] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<Record<string, PickedFile[]>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { getExtras().then(setExtras); }, []);
  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));
  const toggle = (s: Section) => setOpen((p) => ({ ...p, [s]: !p[s] }));

  const submit = async () => {
    setBusy(true); setError('');
    try { setResult(await runTool('marriage-bio-data', { template, icon, data: JSON.stringify(v) }, photos)); }
    catch (e: any) { setError(e?.message || 'Failed'); }
    finally { setBusy(false); }
  };

  const field = (k: string, label: string, ph?: string) => (
    <View style={styles.field} key={k}><Label>{label}</Label><TextInputField value={v[k] || ''} onChangeText={(x) => set(k, x)} placeholder={ph} multiline={k === 'address'} /></View>
  );
  const accordion = (key: Section, title: string, tone: string, content: React.ReactNode) => (
    <View style={styles.accordionWrap}>
      <TouchableOpacity style={[styles.accordion, { backgroundColor: tone }]} onPress={() => toggle(key)}>
        <Text style={styles.accordionText}>{title}</Text><ChevronDown size={18} color="#fff" />
      </TouchableOpacity>
      {open[key] ? <View style={styles.accordionBody}>{content}</View> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Marriage Bio Data" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.titleRow}><Heart size={24} color={COLORS.pink} fill={COLORS.pink} /><PageTitle align="left">Marriage Bio Data</PageTitle></View>
        <Description>Fill the details below and generate PDF</Description>

        <Card>
          <Label>CHOOSE TEMPLATE</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(extras?.bioDataTemplates || []).map((t, i) => (
              <TouchableOpacity key={t} style={[styles.template, { borderColor: template === t ? COLORS.primary : '#E5E7EB' }]} onPress={() => setTemplate(t)}>
                <Text style={styles.templateTitle}>BIO DATA</Text>
                <View style={styles.templatePhoto}><ImageIcon size={22} color="#9CA3AF" /></View>
                <Text style={[styles.templateCaption, template === t && { color: COLORS.primary }]}>{t}</Text>
                {template === t ? <View style={styles.dot} /> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.iconBox} onPress={() => setShowIcons(true)}>
            <Text style={styles.iconGlyph}>☸</Text>
            <Text style={styles.iconLabel}>{icon}</Text>
            <View style={styles.changeBtn}><Text style={styles.changeText}>Change Icon</Text></View>
          </TouchableOpacity>

          {HEADER_FIELDS.map(([k, label, ph]) => field(k, label, ph))}

          {accordion('personal', 'Personal Details', COLORS.primary, <View>{PERSONAL.map(([k, l, p]) => field(k, l, p))}</View>)}
          {accordion('family', 'Family Details', COLORS.orange, <View>{FAMILY.map(([k, l]) => field(k, l, 'Enter name'))}</View>)}
          {accordion('contact', 'Contact Details', COLORS.blue, <View>{CONTACT.map(([k, l, p]) => field(k, l, p))}</View>)}
          {accordion('photos', 'Photos (Optional)', COLORS.pink, (
            <View>
              {([['profilePhoto', 'Profile Photo (Portrait)'], ['fullPhoto', 'Full Screen Photo (Optional, Page 2)']] as const).map(([k, l]) => (
                <View key={k} style={styles.field}>
                  <Label>{l}</Label>
                  <TouchableOpacity style={styles.photoBox} onPress={async () => { const p = await pickAnyImage(); if (p[0]) setPhotos((old) => ({ ...old, [k]: p })); }}>
                    <ImageIcon size={24} color="#9CA3AF" /><Text style={styles.photoText}>{photos[k]?.[0]?.name || 'Tap to select'}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ))}

          <PrimaryButton label="Generate Bio Data PDF" onPress={submit} loading={busy} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download PDF" /> : null}
        </Card>
      </ScrollView>

      <Modal visible={showIcons} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select Banner Icon</Text>
            <Text style={styles.sheetSub}>Choose a religious symbol for your bio data header</Text>
            <View style={styles.iconGrid}>
              {(extras?.bannerIcons || []).map((it) => (
                <TouchableOpacity key={it} style={[styles.iconTile, icon === it && { borderColor: COLORS.primary }]} onPress={() => { setIcon(it); setShowIcons(false); }}>
                  <Text style={styles.iconTileGlyph}>{it === 'Dharma Wheel' ? '☸' : it === 'Islam' ? '☪' : it === 'Cross' ? '✝' : it === 'Om (ॐ)' ? 'ॐ' : it.startsWith('Ganesha') ? '🕉' : '✦'}</Text>
                  <Text style={styles.iconTileText}>{it}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <PrimaryButton label="Close" onPress={() => setShowIcons(false)} color={COLORS.navy} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 8 },
  field: { marginBottom: 8 },
  template: { width: 100, height: 160, borderWidth: 2, borderRadius: 12, padding: 8, marginRight: 10, alignItems: 'center' },
  templateTitle: { fontSize: 10, fontWeight: '800', color: '#7C3AED' },
  templatePhoto: { width: 54, height: 60, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 6, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  templateCaption: { fontSize: 10, color: '#6B7280' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 6 },
  iconBox: { alignItems: 'center', padding: 16, backgroundColor: '#FFFBEB', borderRadius: 14, marginVertical: 14 },
  iconGlyph: { fontSize: 44, color: '#A16207' },
  iconLabel: { marginVertical: 6, fontWeight: '700' },
  changeBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  changeText: { color: '#fff', fontWeight: '700' },
  accordionWrap: { marginTop: 12 },
  accordion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 10, padding: 12 },
  accordionText: { color: '#fff', fontWeight: '800' },
  accordionBody: { paddingTop: 10 },
  photoBox: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#D1D5DB', borderRadius: 12, padding: 18, alignItems: 'center', gap: 6 },
  photoText: { color: COLORS.muted, fontSize: 12 },
  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, maxHeight: '85%' },
  sheetTitle: { fontSize: 19, fontWeight: '800' },
  sheetSub: { color: COLORS.muted, fontSize: 13, marginVertical: 4 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 12 },
  iconTile: { width: '23%', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, padding: 10, margin: '1%', alignItems: 'center' },
  iconTileGlyph: { fontSize: 26 },
  iconTileText: { fontSize: 10, textAlign: 'center', marginTop: 4 },
  error: { color: COLORS.red, marginTop: 10 },
});
