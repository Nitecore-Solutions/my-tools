import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, Sparkles } from 'lucide-react-native';
import { getCatalog } from '../services/api';
import { routeForTool } from '../navigation/routes';
import { APP_NAME, TAGLINE } from '../constants/config';
import { COLORS, RADIUS } from '../constants/theme';
import { CategoryIcon, HindiChip, HomeHeader, ToolCard, SectionDivider } from '../components/ui';
import type { Catalog, Tool } from '../types';

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [quick, setQuick] = useState<string | null>(null);

  useEffect(() => { getCatalog().then(setCatalog); }, []);

  const filtered = useMemo(() => {
    let list = catalog?.tools || [];
    if (category !== 'all') list = list.filter((t) => t.category === category);
    if (quick === 'Photo & Sign') list = list.filter((t) => t.tags.includes('photo') || t.tags.includes('signature'));
    if (quick === 'PDF & Docs') list = list.filter((t) => t.category === 'pdf' || t.tags.includes('form'));
    if (quick === 'Resize & Compress') list = list.filter((t) => t.tags.includes('resize') || t.tags.includes('compression'));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((t) => `${t.title} ${t.screenTitle} ${t.description || ''} ${t.tags.join(' ')}`.toLowerCase().includes(q));
    }
    return list;
  }, [catalog, category, quick, query]);

  const general = filtered.filter((t) => t.category !== 'govt');
  const govt = filtered.filter((t) => t.category === 'govt');
  const open = (tool: Tool) => nav.navigate(routeForTool(tool), { toolId: tool.id });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <HomeHeader title={APP_NAME} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.brandRow}>
          <Image source={require('../../assets/tools/logo.png')} style={styles.logo} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.brandTitle}>{APP_NAME}</Text>
            <Text style={styles.brandSubtitle}>{TAGLINE}</Text>
          </View>
        </View>

        <View style={styles.search}>
          <Search size={20} color="#9CA3AF" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tools, forms, PDF helpers..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {(catalog?.categories || []).map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[styles.catChip, category === c.id && { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft }]}
            >
              <CategoryIcon name={c.icon} size={17} color={category === c.id ? COLORS.primary : '#374151'} />
              <Text style={[styles.catText, category === c.id && { color: COLORS.primary }]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hindiRow}>
          {(catalog?.quickFilters || []).map((h) => (
            <HindiChip key={h.id} label={h.label} selected={quick === h.id} onPress={() => setQuick(quick === h.id ? null : h.id)} />
          ))}
        </ScrollView>

        {!catalog ? (
          <View style={styles.loading}><ActivityIndicator color={COLORS.primary} /></View>
        ) : null}

        {general.length ? (
          <View style={styles.grid}>
            {general.map((t) => <ToolCard key={t.id} tool={t} onPress={() => open(t)} />)}
          </View>
        ) : null}

        {govt.length ? (
          <>
            <SectionDivider label="DOCUMENT & FORM TOOLS" />
            <View style={styles.grid}>
              {govt.map((t) => <ToolCard key={t.id} tool={t} onPress={() => open(t)} />)}
            </View>
          </>
        ) : null}

        {catalog && filtered.length === 0 ? (
          <Text style={styles.empty}>No tools match your search.</Text>
        ) : null}

        <View style={styles.footer}><Sparkles size={14} color="#94A3B8" /><Text style={styles.footerText}>NITECORE SOLUTIONS</Text></View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', marginTop: 12, marginHorizontal: 16, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: '#EEF1F6' },
  logo: { width: 64, height: 64, marginRight: 12 },
  brandTitle: { fontSize: 24, fontWeight: '800', color: '#111827' },
  brandSubtitle: { fontSize: 13, color: COLORS.muted, marginTop: 3 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: RADIUS.pill, marginHorizontal: 16, paddingHorizontal: 18, height: 56, marginTop: 16 },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: COLORS.text },
  chipRow: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 6 },
  catChip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 9, marginRight: 9 },
  catText: { marginLeft: 7, fontSize: 14, fontWeight: '700', color: '#374151' },
  hindiRow: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E9EDF5' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12 },
  loading: { padding: 24, alignItems: 'center' },
  empty: { textAlign: 'center', color: COLORS.muted, padding: 30 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 24 },
  footerText: { color: '#94A3B8', fontSize: 12, letterSpacing: 1 },
});
