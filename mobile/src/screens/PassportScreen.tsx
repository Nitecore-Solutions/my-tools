import React, { useState } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { pickAnyImage } from '../services/picker';
import { runTool } from '../services/api';
import { COLORS } from '../constants/theme';
import { Card, Chip, Description, Label, PageTitle, PrimaryButton, ResultView, ScreenHeader, Steps, UploadBox } from '../components/ui';
import type { PickedFile, RunResult } from '../types';

const STEPS = ['Upload', 'Size', 'Crop', 'Background', 'Cloth', 'Download'];
const SIZES = ['35 × 45 mm', '25 × 35 mm', '50 × 50 mm', '2 × 2 inch'];

export default function PassportScreen() {
  const nav = useNavigation<any>();
  const [file, setFile] = useState<PickedFile | null>(null);
  const [step, setStep] = useState(0);
  const [size, setSize] = useState(SIZES[0]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  const submit = async () => {
    if (!file) return;
    setBusy(true);
    try { setResult(await runTool('passport-size-photo', { size }, { image: [file] })); setStep(5); }
    finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Passport Size Photo" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <PageTitle>Make Passport Size Photo</PageTitle>
        <Description>Welcome to Image Tool - Your Reliable Solution for Passport Size Images!</Description>
        <View style={{ backgroundColor: '#fff', marginHorizontal: 12, borderRadius: 14 }}><Steps steps={STEPS} active={step} /></View>

        <Card style={{ marginTop: 16 }}>
          <Label>Step {step + 1}: {STEPS[step]}</Label>
          <UploadBox
            label="Select Or Drag & Drop Image Here"
            hint={file?.name || 'PNG, JPG, JPEG up to 10MB'}
            onPress={async () => { const p = await pickAnyImage(); if (p[0]) { setFile(p[0]); setStep(1); } }}
            tone="teal"
          />
          <Label>Photo Size</Label>
          <View style={styles.chips}>{SIZES.map((s) => <Chip key={s} label={s} selected={size === s} onPress={() => { setSize(s); setStep(2); }} tone="green" />)}</View>
          <PrimaryButton label="Make Photo Sheet" onPress={submit} loading={busy} color={COLORS.teal} />
          {result ? <ResultView outputs={result.outputs} result={result.result} downloadLabel="Download Photo Sheet" /> : null}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 } });
