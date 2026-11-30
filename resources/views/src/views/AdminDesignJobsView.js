import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable, ScrollView, Image } from 'react-native';
import AdminLayout from '../components/Admin/AdminLayout';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, formatINR } from '../theme/theme';
import { getAdminToken, getDesignJobs, getDesignJob, retryDesignJob } from '../services/adminApi';

const STATUS_COLORS = {
  queued: COLORS.inkMuted,
  processing: COLORS.accentDark,
  completed: COLORS.success,
  failed: COLORS.danger,
};

const STATUS_FILTERS = ['all', 'queued', 'processing', 'completed', 'failed'];

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || COLORS.inkMuted;
  return (
    <View style={[styles.badge, { backgroundColor: `${color}1A`, borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{status}</Text>
    </View>
  );
}

export default function AdminDesignJobsView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [retryingId, setRetryingId] = useState(null);

  const [selectedJob, setSelectedJob] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = useCallback(async (status) => {
    setLoading(true);
    setError('');
    try {
      const params = status && status !== 'all' ? { status } : {};
      const { data } = await getDesignJobs(params);
      setJobs(data || []);
    } catch (err) {
      setError('Could not load design jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAdminToken()) {
      navigation.replace('AdminLogin');
      return;
    }
    load(statusFilter);
  }, [load, navigation, statusFilter]);

  const openDrawer = async (job) => {
    setDrawerOpen(true);
    setDrawerLoading(true);
    setSelectedJob(null);
    try {
      const detail = await getDesignJob(job.id);
      setSelectedJob(detail);
    } catch (err) {
      setSelectedJob({ error: 'Could not load job detail.' });
    } finally {
      setDrawerLoading(false);
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedJob(null);
  };

  const handleRetry = async (id) => {
    setRetryingId(id);
    try {
      await retryDesignJob(id);
      await load(statusFilter);
    } catch (err) {
      // Non-fatal — surface nothing extra, list refresh will show current state.
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <AdminLayout navigation={navigation} activeRoute="AdminDesignJobs">
      <Text style={styles.heading}>AI Design Jobs</Text>
      <Text style={styles.subheading}>Monitor AI Design Studio job pipeline status and retry failures.</Text>

      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((s) => (
          <Pressable
            key={s}
            onPress={() => setStatusFilter(s)}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, statusFilter === s && styles.filterChipTextActive]}>{s}</Text>
          </Pressable>
        ))}
      </View>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!loading && error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && (
        <View style={[styles.tableCard, SHADOW.card]}>
          <ScrollView horizontal>
            <View>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.th, styles.colId]}>Job ID</Text>
                <Text style={[styles.th, styles.colRoom]}>Room Type</Text>
                <Text style={[styles.th, styles.colStyle]}>Style</Text>
                <Text style={[styles.th, styles.colStatus]}>Status</Text>
                <Text style={[styles.th, styles.colProgress]}>Progress</Text>
                <Text style={[styles.th, styles.colCost]}>Cost</Text>
                <Text style={[styles.th, styles.colDate]}>Created At</Text>
                <Text style={[styles.th, styles.colAction]}>Action</Text>
              </View>

              {jobs.length === 0 && (
                <View style={styles.emptyRow}>
                  <Text style={styles.emptyText}>No design jobs yet.</Text>
                </View>
              )}

              {jobs.map((job) => (
                <Pressable key={job.id} style={styles.tableRow} onPress={() => openDrawer(job)}>
                  <Text style={[styles.td, styles.colId]} numberOfLines={1}>
                    {String(job.id).slice(0, 10)}…
                  </Text>
                  <Text style={[styles.td, styles.colRoom]}>{job.room_type}</Text>
                  <Text style={[styles.td, styles.colStyle]}>{job.style_id}</Text>
                  <View style={styles.colStatus}>
                    <StatusBadge status={job.status} />
                  </View>
                  <Text style={[styles.td, styles.colProgress]}>{job.progress ?? 0}%</Text>
                  <Text style={[styles.td, styles.colCost]}>{formatINR(job.cost_inr)}</Text>
                  <Text style={[styles.td, styles.colDate]}>
                    {job.created_at ? new Date(job.created_at).toLocaleString() : '—'}
                  </Text>
                  <View style={styles.colAction}>
                    {job.status === 'failed' && (
                      <Pressable
                        style={styles.retryBtn}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleRetry(job.id);
                        }}
                        disabled={retryingId === job.id}
                      >
                        <Text style={styles.retryBtnText}>
                          {retryingId === job.id ? 'Retrying…' : 'Retry'}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {drawerOpen && (
        <View style={styles.drawerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />
          <View style={[styles.drawer, SHADOW.cardHover]}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Job Detail</Text>
              <Pressable onPress={closeDrawer}>
                <Text style={styles.drawerClose}>✕</Text>
              </Pressable>
            </View>

            {drawerLoading && (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            )}

            {!drawerLoading && selectedJob?.error && <Text style={styles.errorText}>{selectedJob.error}</Text>}

            {!drawerLoading && selectedJob && !selectedJob.error && (
              <ScrollView>
                <Text style={styles.drawerLabel}>Job ID</Text>
                <Text style={styles.drawerValue} selectable>{selectedJob.id}</Text>

                <Text style={styles.drawerLabel}>Status</Text>
                <StatusBadge status={selectedJob.status} />

                <Text style={styles.drawerLabel}>Room Type</Text>
                <Text style={styles.drawerValue}>{selectedJob.room_type || selectedJob.room_type_other || '—'}</Text>

                <Text style={styles.drawerLabel}>Style</Text>
                <Text style={styles.drawerValue}>{selectedJob.style_id}</Text>

                <Text style={styles.drawerLabel}>Preferences</Text>
                <View style={styles.codeBlock}>
                  <Text style={styles.codeText}>{JSON.stringify(selectedJob.preferences ?? {}, null, 2)}</Text>
                </View>

                <Text style={styles.drawerLabel}>Options</Text>
                <View style={styles.codeBlock}>
                  <Text style={styles.codeText}>{JSON.stringify(selectedJob.options ?? {}, null, 2)}</Text>
                </View>

                {selectedJob.status === 'failed' && (
                  <>
                    <Text style={styles.drawerLabel}>Error</Text>
                    <Text style={[styles.drawerValue, { color: COLORS.danger }]}>
                      [{selectedJob.error_code}] {selectedJob.error_message}
                    </Text>
                  </>
                )}

                {Array.isArray(selectedJob.designs) && selectedJob.designs.length > 0 && (
                  <>
                    <Text style={styles.drawerLabel}>Generated Designs ({selectedJob.designs.length})</Text>
                    <View style={styles.thumbRow}>
                      {selectedJob.designs.map((d) => (
                        <View key={d.id} style={styles.thumbCard}>
                          {d.image?.url ? (
                            <Image source={{ uri: d.image.url }} style={styles.thumbImg} resizeMode="cover" />
                          ) : (
                            <View style={[styles.thumbImg, styles.thumbPlaceholder]} />
                          )}
                          <Text style={styles.thumbTitle} numberOfLines={1}>{d.title}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      )}
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  heading: { ...TYPE.displaySm, color: COLORS.primary },
  subheading: { ...TYPE.small, color: COLORS.inkMuted, marginTop: SPACE.xs, marginBottom: SPACE.lg },
  filterRow: { flexDirection: 'row', gap: SPACE.sm, marginBottom: SPACE.lg },
  filterChip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
    borderRadius: RADIUS.chip,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: COLORS.surface,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { ...TYPE.small, color: COLORS.inkMuted, textTransform: 'capitalize' },
  filterChipTextActive: { color: COLORS.dark.text },
  loadingBox: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  errorText: { ...TYPE.body, color: COLORS.danger },
  tableCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.card, overflow: 'hidden' },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  th: { ...TYPE.caption, color: COLORS.inkMuted, fontWeight: '700', textTransform: 'uppercase' },
  td: { ...TYPE.small, color: COLORS.ink },
  colId: { width: 120 },
  colRoom: { width: 120, textTransform: 'capitalize' },
  colStyle: { width: 100 },
  colStatus: { width: 110 },
  colProgress: { width: 80 },
  colCost: { width: 100 },
  colDate: { width: 180 },
  colAction: { width: 100 },
  emptyRow: { padding: SPACE.xl, alignItems: 'center' },
  emptyText: { ...TYPE.small, color: COLORS.inkMuted },
  badge: { paddingHorizontal: SPACE.sm, paddingVertical: 2, borderRadius: RADIUS.chip, borderWidth: 1 },
  badgeText: { ...TYPE.caption, fontWeight: '700', textTransform: 'uppercase' },
  retryBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.input,
  },
  retryBtnText: { ...TYPE.caption, color: '#fff', fontWeight: '700' },
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  drawer: {
    width: 420,
    maxWidth: '100%',
    height: '100%',
    backgroundColor: COLORS.surface,
    padding: SPACE.xl,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACE.lg,
  },
  drawerTitle: { ...TYPE.displaySm, color: COLORS.primary, fontSize: 20 },
  drawerClose: { ...TYPE.bodySemibold, color: COLORS.inkMuted },
  drawerLabel: { ...TYPE.caption, color: COLORS.inkMuted, marginTop: SPACE.lg, marginBottom: SPACE.xs, textTransform: 'uppercase' },
  drawerValue: { ...TYPE.body, color: COLORS.ink },
  codeBlock: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.input,
    padding: SPACE.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  codeText: { ...TYPE.caption, color: COLORS.ink, fontFamily: 'monospace' },
  thumbRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  thumbCard: { width: 100 },
  thumbImg: { width: 100, height: 100, borderRadius: RADIUS.input, backgroundColor: COLORS.background },
  thumbPlaceholder: { borderWidth: 1, borderColor: COLORS.surfaceBorder },
  thumbTitle: { ...TYPE.caption, color: COLORS.inkMuted, marginTop: SPACE.xs },
});
