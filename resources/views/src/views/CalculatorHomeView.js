import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProjectCard from '../components/Calculator/ProjectCard';
import Field from '../components/Calculator/Field';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../theme/siteTheme';
import { listProjects, createProject } from '../services/calculatorApi';

export default function CalculatorHomeView({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', client_name: '', city: '' });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (e) {
      setError('Could not load your projects right now. The calculator service may still be starting up — try again shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openProject = (project) => {
    navigation?.navigate?.('CalculatorTool', { id: project.id, tool: 'rooms' });
  };

  const handleCreate = async () => {
    if (!form.name.trim()) {
      setCreateError('Give the project a name to continue.');
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const project = await createProject({
        name: form.name.trim(),
        client_name: form.client_name.trim() || undefined,
        city: form.city.trim() || undefined,
      });
      setShowForm(false);
      setForm({ name: '', client_name: '', city: '' });
      navigation?.navigate?.('CalculatorTool', { id: project.id, tool: 'rooms' });
    } catch (e) {
      setCreateError('Could not create the project — please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />

      <View style={styles.section}>
        <View style={styles.headRow}>
          <View style={styles.headText}>
            <Text style={styles.eyebrow}>Smart Calculator</Text>
            <Text style={styles.title}>15 estimation tools, one project.</Text>
            <Text style={styles.subtitle}>
              From room areas to a client-ready quotation — built the way working interior design businesses
              price real projects.
            </Text>
          </View>
          <Pressable onPress={() => setShowForm((s) => !s)} style={({ pressed }) => [styles.newBtn, pressed && styles.newBtnPressed]}>
            <Text style={styles.newBtnText}>{showForm ? 'Cancel' : '+ New Project'}</Text>
          </Pressable>
        </View>

        {showForm && (
          <View style={styles.formCard}>
            <View style={styles.formGrid}>
              <Field label="Project name" placeholder="e.g. Sharma Residence 3BHK" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} />
              <Field label="Client name" placeholder="Optional" value={form.client_name} onChangeText={(v) => setForm((f) => ({ ...f, client_name: v }))} />
              <Field label="City" placeholder="e.g. Bangalore" value={form.city} onChangeText={(v) => setForm((f) => ({ ...f, city: v }))} />
            </View>
            {createError ? <Text style={[SITE_TYPE.small, styles.errorText]}>{createError}</Text> : null}
            <Pressable onPress={handleCreate} disabled={creating} style={({ pressed }) => [styles.createBtn, pressed && styles.newBtnPressed, creating && styles.disabled]}>
              {creating ? <ActivityIndicator color={SITE_COLORS.white} size="small" /> : <Text style={styles.newBtnText}>Create & Start with Rooms</Text>}
            </Pressable>
          </View>
        )}

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={SITE_COLORS.brown} />
            <Text style={[SITE_TYPE.small, styles.centerText]}>Loading your projects…</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={[SITE_TYPE.small, styles.errorText]}>{error}</Text>
            <Pressable onPress={load} style={styles.retryBtn}>
              <Text style={[SITE_TYPE.small, styles.retryText]}>Retry</Text>
            </Pressable>
          </View>
        ) : projects.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No projects yet</Text>
            <Text style={[SITE_TYPE.body, styles.emptyBody]}>
              Start your first project to turn room dimensions into a real BOQ and client-ready quotation.
            </Text>
            <Pressable onPress={() => setShowForm(true)} style={({ pressed }) => [styles.newBtn, pressed && styles.newBtnPressed]}>
              <Text style={styles.newBtnText}>+ New Project</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.grid}>
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onPress={() => openProject(p)} />
            ))}
          </View>
        )}
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory },
  rootContent: { flexGrow: 1 },
  section: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 100, flexGrow: 1 },
  headRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACE.lg, marginBottom: SPACE.xl },
  headText: { flexGrow: 1, flexBasis: 420, minWidth: 280 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { ...SITE_TYPE.displayMd, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { ...SITE_TYPE.body, fontSize: 14, color: SITE_COLORS.muted, maxWidth: 640 },

  newBtn: { backgroundColor: SITE_COLORS.ink, paddingHorizontal: SPACE.xl, paddingVertical: SPACE.md },
  newBtnPressed: { opacity: 0.85 },
  newBtnText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },
  disabled: { opacity: 0.6 },

  formCard: {
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    padding: SPACE.xl,
    marginBottom: SPACE.xl,
  },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md, marginBottom: SPACE.sm },
  createBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: SPACE.md, alignItems: 'center', marginTop: SPACE.sm },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xl },

  centerState: { alignItems: 'center', paddingVertical: SPACE.huge, gap: SPACE.md },
  centerText: { color: SITE_COLORS.muted },
  errorText: { color: SITE_COLORS.danger, textAlign: 'center' },
  retryBtn: { borderWidth: 1, borderColor: SITE_COLORS.ink, paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm },
  retryText: { color: SITE_COLORS.ink, fontWeight: '700' },

  emptyState: {
    alignItems: 'center',
    textAlign: 'center',
    paddingVertical: SPACE.huge,
    gap: SPACE.md,
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
  },
  emptyTitle: { ...SITE_TYPE.displaySm, color: SITE_COLORS.ink },
  emptyBody: { color: SITE_COLORS.muted, textAlign: 'center', maxWidth: 480, marginBottom: SPACE.sm },
});
