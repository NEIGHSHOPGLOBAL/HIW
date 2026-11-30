import React, { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH } from '../theme/theme';
import { uploadAsset } from '../services/aiDesignStudioApi';
import { pickWebFile, blobFromUrl } from '../components/AIDesignStudio/fileUpload';

const STEPS = [
  { n: '01', title: 'Upload a photo', body: 'Snap or upload your room — or try a bundled sample.' },
  { n: '02', title: 'Get AI designs', body: 'Our AI returns 4 distinct concept renders in your style.' },
  { n: '03', title: 'Shop the look', body: 'Every design comes with a matched shopping list.' },
  { n: '04', title: 'Connect with experts', body: 'Bring in a verified designer or architect when you’re ready.' },
];

const SAMPLE_ROOMS = [
  {
    id: 'sample-living',
    label: 'Living Room',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'sample-kitchen',
    label: 'Kitchen',
    url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'sample-bedroom',
    label: 'Bedroom',
    url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function AIDesignStudioOverviewView({ navigation }) {
  const [uploading, setUploading] = useState(false);
  const [uploadingSampleId, setUploadingSampleId] = useState(null);
  const [error, setError] = useState(null);

  const goToWizard = (data) => {
    navigation?.navigate?.('AIDesignStudioStart', { assetId: data.assetId, previewUrl: data.url });
  };

  const handleChoosePhoto = async () => {
    setError(null);
    if (Platform.OS !== 'web') {
      setError('Photo upload is currently supported on the web app.');
      return;
    }
    try {
      const file = await pickWebFile('image/jpeg,image/png,image/webp');
      setUploading(true);
      const data = await uploadAsset(file, 'room_photo');
      goToWizard(data);
    } catch (e) {
      if (e?.message !== 'No file selected') {
        setError(e?.response?.data?.error?.message || 'Upload failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSample = async (sample) => {
    setError(null);
    setUploadingSampleId(sample.id);
    try {
      const { blob, filename } = await blobFromUrl(sample.url, `${sample.id}.jpg`);
      const data = await uploadAsset(blob, 'room_photo', filename);
      goToWizard(data);
    } catch (e) {
      setError('Could not load that sample room. Please try again.');
    } finally {
      setUploadingSampleId(null);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>AI DESIGN STUDIO</Text>
        <Text style={[TYPE.displayLg, styles.heroTitle]}>Reimagine your room in minutes.</Text>
        <Text style={[TYPE.body, styles.heroSubtitle]}>
          Upload a photo of your space and our AI will generate 4 complete design concepts — matched
          to your style, colours, and budget — each with a shoppable product list.
        </Text>
      </View>

      <View style={styles.uploadSection}>
        <View style={[styles.uploadCard, SHADOW.card]}>
          <Text style={styles.uploadIcon}>📷</Text>
          <Text style={[TYPE.displaySm, styles.uploadTitle]}>Upload your room photo</Text>
          <Text style={[TYPE.small, styles.uploadHint]}>JPG, PNG or WEBP. Clear, well-lit photos work best.</Text>
          <Pressable
            onPress={handleChoosePhoto}
            disabled={uploading}
            style={({ pressed }) => [styles.primaryCta, pressed && styles.ctaPressed, uploading && styles.ctaDisabled]}
          >
            {uploading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={COLORS.surface} />
                <Text style={styles.primaryCtaText}>Uploading…</Text>
              </View>
            ) : (
              <Text style={styles.primaryCtaText}>Choose Photo</Text>
            )}
          </Pressable>
          {error ? <Text style={[TYPE.small, styles.errorText]}>{error}</Text> : null}
        </View>

        <View style={styles.samplesBlock}>
          <Text style={[TYPE.bodySemibold, styles.samplesTitle]}>Or try a sample room</Text>
          <View style={styles.samplesRow}>
            {SAMPLE_ROOMS.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => handleSample(s)}
                disabled={uploadingSampleId !== null}
                style={[styles.sampleThumb, SHADOW.card]}
              >
                <Image source={{ uri: s.url }} style={styles.sampleImage} resizeMode="cover" />
                <View style={styles.sampleCaption}>
                  <Text style={styles.sampleCaptionText}>{s.label}</Text>
                </View>
                {uploadingSampleId === s.id ? (
                  <View style={styles.sampleOverlay}>
                    <ActivityIndicator size="small" color={COLORS.surface} />
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.stepsSection}>
        <Text style={[TYPE.displaySm, styles.sectionTitle]}>How it works</Text>
        <View style={styles.stepsRow}>
          {STEPS.map((step) => (
            <View key={step.n} style={styles.stepCard}>
              <Text style={styles.stepNumber}>{step.n}</Text>
              <Text style={[TYPE.bodySemibold, styles.stepTitle]}>{step.title}</Text>
              <Text style={[TYPE.small, styles.stepBody]}>{step.body}</Text>
            </View>
          ))}
        </View>
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },

  hero: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingTop: SPACE.huge, paddingBottom: SPACE.xl },
  eyebrow: { ...TYPE.caption, color: COLORS.accentDark, letterSpacing: 1.5, fontWeight: '700', marginBottom: SPACE.md },
  heroTitle: { color: COLORS.primary, maxWidth: 720, marginBottom: SPACE.md },
  heroSubtitle: { color: COLORS.inkMuted, maxWidth: 620 },

  uploadSection: {
    maxWidth: MAX_WIDTH,
    width: '100%',
    marginHorizontal: 'auto',
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.xxl,
  },
  uploadCard: {
    flexBasis: 360,
    flexGrow: 1,
    minWidth: 300,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    padding: SPACE.xxl,
    alignItems: 'center',
  },
  uploadIcon: { fontSize: 40, marginBottom: SPACE.sm },
  uploadTitle: { color: COLORS.primary, textAlign: 'center', marginBottom: SPACE.xs },
  uploadHint: { color: COLORS.inkMuted, textAlign: 'center', marginBottom: SPACE.lg },
  primaryCta: { backgroundColor: COLORS.accent2, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999 },
  primaryCtaText: { ...TYPE.bodySemibold, color: COLORS.surface },
  ctaPressed: { opacity: 0.85 },
  ctaDisabled: { opacity: 0.7 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  errorText: { color: COLORS.danger, marginTop: SPACE.md, textAlign: 'center' },

  samplesBlock: { flexBasis: 360, flexGrow: 1, minWidth: 300 },
  samplesTitle: { color: COLORS.primary, marginBottom: SPACE.md },
  samplesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  sampleThumb: {
    flexBasis: 140,
    flexGrow: 1,
    minWidth: 110,
    height: 120,
    borderRadius: RADIUS.image,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceBorder,
    position: 'relative',
  },
  sampleImage: { width: '100%', height: '100%' },
  sampleCaption: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(31,58,51,0.75)', paddingVertical: 4, paddingHorizontal: SPACE.sm },
  sampleCaptionText: { ...TYPE.caption, color: COLORS.surface, fontWeight: '600' },
  sampleOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,28,24,0.5)', alignItems: 'center', justifyContent: 'center' },

  stepsSection: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.huge },
  sectionTitle: { color: COLORS.primary, marginBottom: SPACE.xxl },
  stepsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xl, justifyContent: 'space-between' },
  stepCard: { flexGrow: 1, flexBasis: 220, minWidth: 220 },
  stepNumber: { ...TYPE.displaySm, color: COLORS.accent, marginBottom: SPACE.sm },
  stepTitle: { color: COLORS.primary, marginBottom: SPACE.xs },
  stepBody: { color: COLORS.inkMuted },
});
