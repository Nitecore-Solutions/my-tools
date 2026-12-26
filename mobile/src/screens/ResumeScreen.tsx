import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Check } from 'lucide-react-native';
import { getExtras, runTool } from '../services/api';
import { pickAnyImage } from '../services/picker';
import { COLORS } from '../constants/theme';
import { Card, Chip, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, TextInputField } from '../components/ui';
import type { Extras, PickedFile, RunResult } from '../types';

function YellowSection({ title }: { title: string }) {
  return <View style={styles.sectionBar}><Text style={styles.sectionText}>{title}</Text></View>;
}

export default function ResumeScreen() {
  const nav = useNavigation<any>();
  const [v, setV] = useState<Record<string, string>>({
    objective: '', skills: '', fatherName: '', dob: '', gender: 'Male', nationality: 'Indian',
    language: 'Hindi, English', religion: 'Hindu', hobbies: 'Cricket, Travelling',
    declaration: 'I hereby declare that the information provided above is true to the best of my knowledge and belief.',
  });
  const [toggle, setToggle] = useState<Record<string, boolean>>({ skills: true, certifications: false, experience: false, projects: false });
  const [education, setEducation] = useState([{ exam: '', board: '', year: '', percent: '' }]);
  const [extras, setExtras] = useState<Extras | null>(null);
  const [design, setDesign] = useState(1);
  const [photo, setPhoto] = useState<PickedFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { getExtras().then(setExtras); }, []);
  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));
  const field = (key: string, label: string, placeholder?: string) => (
    <View style={styles.field} key={key}><Label>{label}</Label><TextInputField value={v[key] || ''} onChangeText={(x) => set(key, x)} placeholder={placeholder} /></View>
  );

  const submit = async () => {
    setBusy(true); setError('');
    try {
      const payload = { ...v, education, skills: toggle.skills ? v.skills : '' };
      setResult(await runTool('resume-maker', { design: String(design), data: JSON.stringify(payload) }, photo ? { photo: [photo] } : {}));
    } catch (e: any) { setError(e?.message || 'Failed'); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Resume Maker" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <PageTitle>Resume Maker Online</PageTitle>
        <Card>
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>{field('name', 'Name', 'Full Name')}</View>
            <TouchableOpacity style={styles.photoBtn} onPress={async () => { const p = await pickAnyImage(); if (p[0]) setPhoto(p[0]); }}>
              <Text style={styles.photoText}>+ Photo</Text>
            </TouchableOpacity>
          </View>
          {field('email', 'Email', 'Email')}
          {field('phone', 'Phone', 'Phone')}
          {field('address', 'Address', 'Address')}

          <YellowSection title="CAREER OBJECTIVE" />
          <TextInputField value={v.objective} onChangeText={(x) => set('objective', x)} placeholder="Your career objective..." multiline />
          <Chip label="Edit" onPress={() => {}} />

          <YellowSection title="EDUCATION QUALIFICATION" />
          <View style={styles.tableHead}><Text style={styles.th}>Exam Name</Text><Text style={styles.th}>Board/University</Text><Text style={styles.th}>Year</Text><Text style={styles.th}>%/CGPA</Text></View>
          {education.map((e, i) => (
            <View style={styles.row} key={i}>
              {(['exam', 'board', 'year', 'percent'] as const).map((k) => (
                <TextInputField key={k} value={e[k]} onChangeText={(x) => setEducation((p) => p.map((row, j) => j === i ? { ...row, [k]: x } : row))} placeholder={k} />
              ))}
            </View>
          ))}
          <Chip label="+ Add More" onPress={() => setEducation((p) => [...p, { exam: '', board: '', year: '', percent: '' }])} />

          {([['SKILLS', 'skills', 'e.g. MS Word, MS Excel'], ['COURSE CERTIFICATIONS', 'certifications', 'e.g. Certification name'], ['WORK EXPERIENCE', 'experience', 'e.g. Job title'], ['PROJECTS', 'projects', 'e.g. Project name']] as const).map(([title, key, ph]) => (
            <View key={key}>
              <YellowSection title={title} />
              <TextInputField value={v[key] || ''} onChangeText={(x) => set(key, x)} placeholder={ph} />
              <TouchableOpacity style={styles.toggleRow} onPress={() => setToggle((p) => ({ ...p, [key]: !p[key] }))}>
                <Text style={styles.toggleLabel}>Do you have {key}?</Text>
                <View style={[styles.switch, { backgroundColor: toggle[key] ? COLORS.green : '#D1D5DB' }]}><View style={[styles.knob, { left: toggle[key] ? 24 : 2 }]} /></View>
              </TouchableOpacity>
            </View>
          ))}

          <YellowSection title="PERSONAL DETAILS" />
          {field('fatherName', "Father's Name", 'Father Name')}
          {field('dob', 'Date of Birth', 'DD Month YYYY')}
          {field('gender', 'Gender')}
          {field('nationality', 'Nationality')}
          {field('language', 'Language Known')}
          {field('religion', 'Religion')}
          {field('hobbies', 'Hobbies')}

          <YellowSection title="DECLARATION" />
          <TextInputField value={v.declaration} onChangeText={(x) => set('declaration', x)} multiline />

          <Label>Select Resume Design:</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(extras?.resumeDesigns || []).map((d) => (
              <TouchableOpacity key={d.id} style={[styles.designCard, { borderColor: d.color }, design === d.id && { backgroundColor: d.color }]} onPress={() => setDesign(d.id)}>
                <Text style={styles.designNum}>{d.id}</Text>
                <Text style={[styles.designName, design === d.id && { color: '#fff' }]}>{d.name}</Text>
                <Text style={[styles.designStyle, design === d.id && { color: '#fff' }]}>{d.style}</Text>
                {design === d.id ? <Check size={16} color="#fff" /> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <PrimaryButton label="Generate PDF Resume" onPress={submit} loading={busy} color="#FACC15" />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download PDF" /> : null}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBar: { backgroundColor: '#FDE047', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginVertical: 14 },
  sectionText: { fontWeight: '800', color: '#713F12', fontSize: 13 },
  field: { marginBottom: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  photoBtn: { width: 78, height: 78, borderRadius: 39, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  photoText: { color: COLORS.muted, fontSize: 12 },
  tableHead: { flexDirection: 'row', marginBottom: 6 },
  th: { flex: 1, fontSize: 10, fontWeight: '700', color: '#6B7280' },
  row: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7 },
  toggleLabel: { color: '#374151', fontSize: 14 },
  switch: { width: 46, height: 26, borderRadius: 13, justifyContent: 'center' },
  knob: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', left: 2 },
  designCard: { width: 120, borderWidth: 2, borderRadius: 12, padding: 12, marginRight: 10, marginBottom: 10 },
  designNum: { fontSize: 24, fontWeight: '800', color: '#374151' },
  designName: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  designStyle: { fontSize: 11, color: COLORS.muted },
  error: { color: COLORS.red, marginTop: 10 },
});
