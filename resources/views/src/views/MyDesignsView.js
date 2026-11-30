import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, ActivityIndicator, TextInput, StyleSheet } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { fetchMyDesignJobs, renameDesign, toggleFavouriteDesign, deleteDesign } from '../services/myDesignsApi';

const STATUS_LABEL = {
  queued: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
};

/**
 * Design generation history (user.md §10). Now auth-gated server-side, so
 * this reads the authoritative /me/designs list instead of the old
 * localStorage-only job list.
 */
export default function MyDesignsView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    fetchMyDesignJobs()
      .then(setJobs)
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleOpen = (job, design) => {
    navigation?.navigate?.('DesignDetail', { id: design?.id, jobId: job.jobId });
  };

  const handleFavourite = async (design) => {
    await toggleFavouriteDesign(design.id);
    load();
  };

  const startRename = (design) => {
    setRenamingId(design.id);
    setRenameValue(design.title || '');
  };

  const commitRename = async (design) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (!title || title === design.title) return;
    await renameDesign(design.id, title);
    load();
  };

  const handleDelete = async (design) => {
    await deleteDesign(design.id);
    load();
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <Text style={styles.eyebrow}>Account</Text>
        <Text style={styles.title}>My Designs</Text>
        <Text style={styles.subtitle}>Every AI design generation you've run, with credits used and status.</Text>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={SITE_COLORS.brown} />
          </View>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No designs yet</Text>
            <Text style={styles.emptyBody}>Generate your first set of AI design concepts to see them here.</Text>
            <Pressable style={styles.emptyBtn} onPress={() => navigation?.navigate?.('AIDesignStudio')}>
              <Text style={styles.emptyBtnText}>Start Designing</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.jobList}>
            {jobs.map((job) => (
              <View key={job.jobId} style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <View>
                    <Text style={styles.jobTitle}>{job.roomType} · {job.styleId}</Text>
                    <Text style={styles.jobMeta}>{new Date(job.createdAt).toLocaleDateString()} · {job.creditsConsumed} credits used</Text>
                  </View>
                  <Text style={[styles.statusPill, job.status === 'failed' && styles.statusPillFailed]}>{STATUS_LABEL[job.status] || job.status}</Text>
                </View>

                {job.status === 'failed' ? (
                  <Text style={styles.errorText}>{job.error?.message || 'Generation failed. Your credits were refunded.'}</Text>
                ) : (
                  <View style={styles.designGrid}>
                    {job.designs.map((design) => (
                      <View key={design.id} style={styles.designCard}>
                        <Pressable onPress={() => handleOpen(job, design)}>
                          {design.imageUrl ? (
                            <Image source={{ uri: design.imageUrl }} style={styles.designImage} resizeMode="cover" />
                          ) : (
                            <View style={[styles.designImage, styles.designImagePlaceholder]} />
                          )}
                        </Pressable>
                        {renamingId === design.id ? (
                          <TextInput
                            style={styles.renameInput}
                            value={renameValue}
                            onChangeText={setRenameValue}
                            autoFocus
                            onBlur={() => commitRename(design)}
                            onSubmitEditing={() => commitRename(design)}
                          />
                        ) : (
                          <Pressable onPress={() => startRename(design)}>
                            <Text style={styles.designTitle} numberOfLines={1}>{design.title}</Text>
                          </Pressable>
                        )}
                        <View style={styles.designActions}>
                          <Pressable onPress={() => handleFavourite(design)}>
                            <Text style={[styles.actionText, design.isFavourite && styles.actionTextActive]}>{design.isFavourite ? '★ Favourited' : '☆ Favourite'}</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDelete(design)}>
                            <Text style={styles.actionTextDanger}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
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
  body: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 100, minHeight: 400 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 36, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { fontFamily: SITE_FONTS.body, fontSize: 14, color: SITE_COLORS.muted, marginBottom: SPACE.xxl },

  loadingWrap: { alignItems: 'center', paddingVertical: SPACE.xxxl },

  emptyWrap: { alignItems: 'center', paddingVertical: SPACE.xxxl, gap: SPACE.sm },
  emptyTitle: { fontFamily: SITE_FONTS.display, fontSize: 22, color: SITE_COLORS.ink },
  emptyBody: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted, textAlign: 'center' },
  emptyBtn: { backgroundColor: SITE_COLORS.ink, paddingHorizontal: SPACE.xl, paddingVertical: 13, marginTop: SPACE.md },
  emptyBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },

  jobList: { gap: SPACE.xl },
  jobCard: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.lg },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACE.md },
  jobTitle: { fontFamily: SITE_FONTS.body, fontSize: 13, fontWeight: '700', color: SITE_COLORS.ink, textTransform: 'capitalize' },
  jobMeta: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted, marginTop: 2 },
  statusPill: { fontFamily: SITE_FONTS.body, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: SITE_COLORS.success, borderWidth: 1, borderColor: SITE_COLORS.success, paddingVertical: 4, paddingHorizontal: 9 },
  statusPillFailed: { color: SITE_COLORS.danger, borderColor: SITE_COLORS.danger },
  errorText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger },

  designGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  designCard: { flexBasis: 180, flexGrow: 1, minWidth: 160 },
  designImage: { width: '100%', height: 130, backgroundColor: SITE_COLORS.sand },
  designImagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  designTitle: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink, marginTop: SPACE.xs },
  renameInput: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.ink, marginTop: SPACE.xs, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.brown, paddingVertical: 2 },
  designActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACE.xs },
  actionText: { fontFamily: SITE_FONTS.body, fontSize: 10, color: SITE_COLORS.muted },
  actionTextActive: { color: SITE_COLORS.brown, fontWeight: '700' },
  actionTextDanger: { fontFamily: SITE_FONTS.body, fontSize: 10, color: SITE_COLORS.danger },
});
