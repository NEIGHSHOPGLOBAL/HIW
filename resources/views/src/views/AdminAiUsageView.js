import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import AdminLayout from '../components/Admin/AdminLayout';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, formatINR } from '../theme/theme';
import { getAdminToken, getGeminiUsage } from '../services/adminApi';

const CHART_HEIGHT = 160;

function BarChart({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.cost));
  return (
    <View style={styles.chartCard}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartRow}>
          {daily.map((d) => {
            const h = Math.max(2, Math.round((d.cost / max) * CHART_HEIGHT));
            return (
              <View key={d.date} style={styles.barCol}>
                <Text style={styles.barValue}>{d.cost > 0 ? formatINR(d.cost) : ''}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.bar, { height: h }]} />
                </View>
                <Text style={styles.barLabel}>{d.date.slice(5)}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function BreakdownTable({ title, rows, labelKey }) {
  return (
    <View style={[styles.breakdownCard, SHADOW.card]}>
      <Text style={styles.breakdownTitle}>{title}</Text>
      <View style={styles.breakdownHeaderRow}>
        <Text style={[styles.th, styles.colLabel]}>{labelKey === 'model' ? 'Model' : 'Kind'}</Text>
        <Text style={[styles.th, styles.colCalls]}>Calls</Text>
        <Text style={[styles.th, styles.colCost]}>Cost</Text>
      </View>
      {rows.length === 0 && <Text style={styles.emptyText}>No usage recorded.</Text>}
      {rows.map((r) => (
        <View key={r[labelKey]} style={styles.breakdownRow}>
          <Text style={[styles.td, styles.colLabel]}>{r[labelKey]}</Text>
          <Text style={[styles.td, styles.colCalls]}>{r.calls}</Text>
          <Text style={[styles.td, styles.colCost]}>{formatINR(r.cost)}</Text>
        </View>
      ))}
    </View>
  );
}

export default function AdminAiUsageView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGeminiUsage(30);
      setUsage(data);
    } catch (err) {
      setError('Could not load Gemini usage data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAdminToken()) {
      navigation.replace('AdminLogin');
      return;
    }
    load();
  }, [load, navigation]);

  return (
    <AdminLayout navigation={navigation} activeRoute="AdminAiUsage">
      <Text style={styles.heading}>Gemini Usage & Cost</Text>
      <Text style={styles.subheading}>Last 30 days of Gemini API spend for the AI Design Studio.</Text>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!loading && error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && usage && (
        <>
          <Text style={styles.sectionLabel}>Daily Spend</Text>
          <BarChart daily={usage.daily || []} />

          <View style={styles.breakdownRow2}>
            <BreakdownTable title="By Model" rows={usage.byModel || []} labelKey="model" />
            <BreakdownTable title="By Kind" rows={usage.byKind || []} labelKey="kind" />
          </View>
        </>
      )}
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  heading: { ...TYPE.displaySm, color: COLORS.primary },
  subheading: { ...TYPE.small, color: COLORS.inkMuted, marginTop: SPACE.xs, marginBottom: SPACE.xl },
  loadingBox: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  errorText: { ...TYPE.body, color: COLORS.danger },
  sectionLabel: { ...TYPE.bodySemibold, color: COLORS.ink, marginBottom: SPACE.sm },
  chartCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
    marginBottom: SPACE.xl,
  },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.sm, height: CHART_HEIGHT + 48 },
  barCol: { width: 36, alignItems: 'center', justifyContent: 'flex-end' },
  barValue: { ...TYPE.caption, color: COLORS.inkMuted, fontSize: 9, marginBottom: 2, height: 12 },
  barTrack: { height: CHART_HEIGHT, width: 16, justifyContent: 'flex-end' },
  bar: { width: 16, backgroundColor: COLORS.accent, borderRadius: 4 },
  barLabel: { ...TYPE.caption, color: COLORS.inkMuted, fontSize: 9, marginTop: SPACE.xs },
  breakdownRow2: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.lg },
  breakdownCard: {
    flexGrow: 1,
    minWidth: 320,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
  },
  breakdownTitle: { ...TYPE.bodySemibold, color: COLORS.ink, marginBottom: SPACE.md },
  breakdownHeaderRow: {
    flexDirection: 'row',
    paddingBottom: SPACE.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  breakdownRow: {
    flexDirection: 'row',
    paddingVertical: SPACE.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  th: { ...TYPE.caption, color: COLORS.inkMuted, fontWeight: '700', textTransform: 'uppercase' },
  td: { ...TYPE.small, color: COLORS.ink },
  colLabel: { flex: 1 },
  colCalls: { width: 70, textAlign: 'right' },
  colCost: { width: 100, textAlign: 'right' },
  emptyText: { ...TYPE.small, color: COLORS.inkMuted, paddingVertical: SPACE.md },
});
