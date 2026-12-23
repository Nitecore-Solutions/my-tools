import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Play } from 'lucide-react-native';
import { getExtras, runTool } from '../services/api';
import { COLORS } from '../constants/theme';
import { Card, Chip, Description, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, TextInputField } from '../components/ui';
import type { Extras, RunResult } from '../types';

const DURATIONS = ['30 sec', '1 min', '2 min', '5 min'];

export default function TypingScreen() {
  const nav = useNavigation<any>();
  const [extras, setExtras] = useState<Extras | null>(null);
  const [duration, setDuration] = useState('1 min');
  const [lesson, setLesson] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { getExtras().then(setExtras); }, []);
  const seconds = { '30 sec': 30, '1 min': 60, '2 min': 120, '5 min': 300 }[duration] || 60;
  const current = extras?.typingLessons.find((l) => l.no === lesson);

  const submit = async () => {
    setBusy(true);
    try { setResult(await runTool('typing-test', { lesson: String(lesson || 1), typed, seconds: String(seconds) })); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Typing Test" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <PageTitle>Typing Practice</PageTitle>
        <Description>Practice typing on Home, Top, and Bottom rows to build high accuracy and muscle memory.</Description>
        <Card>
          <Label>Practice Duration</Label>
          <View style={styles.chips}>{DURATIONS.map((d) => <Chip key={d} label={d} selected={duration === d} onPress={() => setDuration(d)} />)}</View>

          {!current ? (
            <>
              <Label>Select Level (15 Lessons)</Label>
              {(extras?.typingLessons || []).map((l) => (
                <TouchableOpacity key={l.no} style={styles.lesson} onPress={() => { setLesson(l.no); setTyped(''); setResult(null); }}>
                  <View style={styles.lessonNum}><Text style={styles.lessonNumText}>{l.no}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonTitle}>{l.title}</Text>
                    <Text style={styles.lessonSub} numberOfLines={1}>Focus on keys… {l.text.slice(0, 48)}</Text>
                  </View>
                  <View style={[styles.badge, l.level === 'Easy' ? { backgroundColor: '#DCFCE7' } : l.level === 'Medium' ? { backgroundColor: '#FEF9C3' } : { backgroundColor: '#FEE2E2' }]}>
                    <Text style={styles.badgeText}>{l.level}</Text>
                  </View>
                  <Play size={16} color={COLORS.primary} fill={COLORS.primary} />
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <View>
              <Label>Lesson {current.no}: {current.title} · {current.level}</Label>
              <View style={styles.target}><Text style={styles.targetText}>{current.text}</Text></View>
              <Label>Type here</Label>
              <TextInputField value={typed} onChangeText={setTyped} placeholder="Start typing the text above..." multiline />
              <PrimaryButton label="Check Result" onPress={submit} loading={busy} />
              {result ? <ResultView outputs={result.outputs} result={result.result} /> : null}
              <Chip label="← Back to lessons" onPress={() => { setLesson(null); setTyped(''); setResult(null); }} />
            </View>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  lessonNum: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  lessonNumText: { color: COLORS.primary, fontWeight: '800' },
  lessonTitle: { fontSize: 14, fontWeight: '700' },
  lessonSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#374151' },
  target: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, marginVertical: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  targetText: { fontSize: 16, color: '#334155', lineHeight: 24 },
});
