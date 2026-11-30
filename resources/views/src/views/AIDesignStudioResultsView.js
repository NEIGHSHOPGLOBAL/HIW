import React, { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, MAX_WIDTH } from '../theme/theme';
import { createDesignJob } from '../services/aiDesignStudioApi';
import DesignCard from '../components/AIDesignStudio/DesignCard';
import PlaygroundModal from '../components/AIDesignStudio/PlaygroundModal';

const HEADER_CLEAR = Platform.OS === 'web' ? 108 : SPACE.xl;

export default function AIDesignStudioResultsView({ navigation, route }) {
  const { jobId, requestPayload, previewUrl } = route?.params || {};
  const [designs, setDesigns] = useState(route?.params?.designs || []);
  const [playgroundDesign, setPlaygroundDesign] = useState(null);
  const [generatingMore, setGeneratingMore] = useState(false);
  const [error, setError] = useState(null);

  const handleViewDetails = (design) => {
    // Pass only serializable route params — full design objects become
    // `design=[object Object]` in the URL and break deep links.
    navigation?.navigate?.('DesignDetail', {
      id: design?.id,
      jobId,
    });
  };

  const handleRegenerated = (newDesign) => {
    if (newDesign) setDesigns((prev) => [...prev, newDesign]);
  };

  const handleGenerateMore = async () => {
    if (!requestPayload) return;
    setError(null);
    setGeneratingMore(true);
    try {
      const data = await createDesignJob(requestPayload);
      navigation?.replace?.('AIDesignStudioProgress', { jobId: data.jobId, requestPayload, previewUrl });
    } catch (e) {
      setError('Could not start a new batch. Please try again.');
      setGeneratingMore(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} solid />
      <View style={[styles.body, { paddingTop: HEADER_CLEAR }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[TYPE.displayMd, styles.title]}>Your Designs</Text>
            <Text style={[TYPE.body, styles.subtitle]}>
              {designs.length} concept{designs.length === 1 ? '' : 's'} ready — explore, shop, or tweak any of them.
            </Text>
          </View>
          {requestPayload ? (
            <Pressable
              onPress={handleGenerateMore}
              disabled={generatingMore}
              style={[styles.generateMoreBtn, generatingMore && styles.generateMoreBtnDisabled]}
            >
              {generatingMore ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={COLORS.surface} />
                  <Text style={styles.generateMoreBtnText}>Starting…</Text>
                </View>
              ) : (
                <Text style={styles.generateMoreBtnText}>Generate More</Text>
              )}
            </Pressable>
          ) : null}
        </View>

        {error ? <Text style={[TYPE.small, styles.errorText]}>{error}</Text> : null}

        {previewUrl ? (
          <View style={styles.beforeRow}>
            <Text style={[TYPE.caption, styles.beforeLabel]}>ORIGINAL ROOM</Text>
            <Image source={{ uri: previewUrl }} style={styles.beforeThumb} resizeMode="cover" />
          </View>
        ) : null}

        {designs.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={[TYPE.body, styles.emptyText]}>No designs to show yet.</Text>
            <Pressable style={styles.emptyBtn} onPress={() => navigation?.navigate?.('AIDesignStudio')}>
              <Text style={styles.emptyBtnText}>Start a New Design</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.grid}>
            {designs.map((d) => (
              <DesignCard
                key={d.id}
                design={d}
                onViewDetails={() => handleViewDetails(d)}
                onPlayground={() => setPlaygroundDesign(d)}
              />
            ))}
          </View>
        )}
      </View>
      <Footer />

      <PlaygroundModal
        visible={!!playgroundDesign}
        design={playgroundDesign}
        jobId={jobId}
        onClose={() => setPlaygroundDesign(null)}
        onRegenerated={handleRegenerated}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  body: { maxWidth: MAX_WIDTH, width: '100%', alignSelf: 'center', paddingHorizontal: SPACE.xl, paddingBottom: SPACE.xxl },
  headerRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACE.lg, marginBottom: SPACE.lg },
  title: { color: COLORS.primary, marginBottom: SPACE.xs },
  subtitle: { color: COLORS.inkMuted, maxWidth: 480 },
  generateMoreBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACE.xl, paddingVertical: SPACE.md, borderRadius: 999 },
  generateMoreBtnDisabled: { opacity: 0.75 },
  generateMoreBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  errorText: { color: COLORS.danger, marginBottom: SPACE.md },

  beforeRow: { marginBottom: SPACE.xl },
  beforeLabel: { color: COLORS.inkMuted, fontWeight: '700', letterSpacing: 1, marginBottom: SPACE.sm },
  beforeThumb: { width: 160, height: 110, borderRadius: RADIUS.image, backgroundColor: COLORS.surfaceBorder },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xl },

  emptyWrap: { alignItems: 'center', paddingVertical: SPACE.xxxl, gap: SPACE.md },
  emptyText: { color: COLORS.inkMuted },
  emptyBtn: { backgroundColor: COLORS.accent2, paddingHorizontal: SPACE.xl, paddingVertical: SPACE.lg, borderRadius: 999 },
  emptyBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
});
