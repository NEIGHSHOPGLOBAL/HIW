import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AdminLayout from '../components/Admin/AdminLayout';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, formatINR } from '../theme/theme';
import { getAdminToken, getDashboard } from '../services/adminApi';

function KpiCard({ label, value, accent }) {
  return (
    <View style={[styles.kpiCard, SHADOW.card]}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, accent && { color: accent }]}>{value}</Text>
    </View>
  );
}

export default function AdminDashboardView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [kpis, setKpis] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboard();
      setKpis(data);
    } catch (err) {
      setError('Could not load dashboard data.');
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

  const failed = kpis?.jobs?.failed ?? 0;

  return (
    <AdminLayout navigation={navigation} activeRoute="AdminDashboard">
      <Text style={styles.heading}>Dashboard</Text>
      <Text style={styles.subheading}>AI Design Studio job health + Gemini spend at a glance.</Text>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!loading && error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && kpis && (
        <>
          <View style={styles.kpiRow}>
            <KpiCard label="Total Jobs" value={kpis.jobs.total} />
            <KpiCard label="Completed" value={kpis.jobs.completed} accent={COLORS.success} />
            <KpiCard label="Failed" value={kpis.jobs.failed} accent={COLORS.danger} />
            <KpiCard label="Success Rate" value={`${kpis.jobs.successRatePct}%`} />
            <KpiCard label="Gemini Spend Today" value={formatINR(kpis.geminiSpend.today)} accent={COLORS.accentDark} />
            <KpiCard label="Gemini Spend This Month" value={formatINR(kpis.geminiSpend.month)} accent={COLORS.accentDark} />
          </View>

          <View style={[styles.alertCard, SHADOW.card, failed > 0 ? styles.alertWarning : styles.alertOk]}>
            <Text style={styles.alertTitle}>{failed > 0 ? 'Attention needed' : 'All systems normal'}</Text>
            <Text style={styles.alertBody}>
              {failed > 0
                ? `${failed} job${failed === 1 ? '' : 's'} failed — check AI Jobs for details and retry.`
                : 'No failed AI Design Studio jobs right now.'}
            </Text>
          </View>

          <View style={styles.note}>
            <Text style={styles.noteText}>
              Pending professional approvals: N/A this phase — the Professionals Marketplace has not launched yet.
            </Text>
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
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.lg, marginBottom: SPACE.xl },
  kpiCard: {
    flexGrow: 1,
    minWidth: 180,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
  },
  kpiLabel: { ...TYPE.small, color: COLORS.inkMuted, marginBottom: SPACE.xs },
  kpiValue: { ...TYPE.displaySm, color: COLORS.ink },
  alertCard: {
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
    borderLeftWidth: 4,
    marginBottom: SPACE.lg,
    backgroundColor: COLORS.surface,
  },
  alertWarning: { borderLeftColor: COLORS.warning },
  alertOk: { borderLeftColor: COLORS.success },
  alertTitle: { ...TYPE.bodySemibold, color: COLORS.ink, marginBottom: SPACE.xs },
  alertBody: { ...TYPE.small, color: COLORS.inkMuted },
  note: { paddingVertical: SPACE.sm },
  noteText: { ...TYPE.caption, color: COLORS.inkMuted },
});
