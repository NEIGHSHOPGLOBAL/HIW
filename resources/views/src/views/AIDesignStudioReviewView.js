import React, { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import Header from '../components/Header';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH } from '../theme/theme';
import {
  roomTypeLabel,
  capitalize,
  colourPaletteHex,
  buildDesignJobPayload,
  LAYOUTS,
} from '../controllers/useAIDesignStudioController';
import { createDesignJob } from '../services/aiDesignStudioApi';
import { sessionId } from '../services/apiClient';
import WizardProgress from '../components/AIDesignStudio/WizardProgress';

function SummaryRow({ label, value, onEdit }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryTextCol}>
        <Text style={[TYPE.small, styles.summaryLabel]}>{label}</Text>
        <Text style={[TYPE.bodyMedium, styles.summaryValue]}>{value || '—'}</Text>
      </View>
      {onEdit ? (
        <Pressable onPress={onEdit}>
          <Text style={styles.editLink}>Edit</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function AIDesignStudioReviewView({ navigation, route }) {
  const params = route?.params || {};
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);

  const layoutInfo = LAYOUTS.find((l) => l.id === params.layout);
  const colourLabel = (params.colourPalettes || []).map(capitalize).join(', ');
  const materialLabel = (params.materials || []).map(capitalize).join(', ');

  const editStart = () => navigation?.navigate?.('AIDesignStudioStart', params);
  const editStyle = () => navigation?.navigate?.('AIDesignStudioStyle', params);
  const editPreferences = () => navigation?.navigate?.('AIDesignStudioPreferences', params);

  const handleGenerate = async () => {
    setErrors([]);
    setSubmitting(true);
    try {
      const payload = buildDesignJobPayload(params, sessionId);
      const data = await createDesignJob(payload);
      navigation?.navigate?.('AIDesignStudioProgress', {
        jobId: data.jobId,
        requestPayload: payload,
        previewUrl: params.previewUrl,
      });
    } catch (e) {
      const apiErrors = e?.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length) {
        setErrors(apiErrors.map((er) => (typeof er === 'string' ? er : er.message || JSON.stringify(er))));
      } else {
        setErrors([
          e?.response?.data?.error?.message ||
            e?.response?.data?.message ||
            'Something went wrong creating your design job. Please try again.',
        ]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <WizardProgress stage={3} />
        <Text style={[TYPE.caption, styles.stepLabel]}>STEP 3 OF 3</Text>
        <Text style={[TYPE.displayMd, styles.title]}>Review your request</Text>
        <Text style={[TYPE.body, styles.subtitle]}>
          Double-check everything below before we generate your 4 design concepts.
        </Text>

        <View style={styles.layout}>
          <View style={styles.photoCol}>
            {params.previewUrl ? (
              <Image source={{ uri: params.previewUrl }} style={styles.photo} resizeMode="cover" />
            ) : (
              <View style={[styles.photo, styles.photoPlaceholder]} />
            )}
          </View>

          <View style={[styles.summaryCard, SHADOW.card]}>
            <SummaryRow label="Room Type" value={params.roomType === 'other' ? params.roomTypeOther : roomTypeLabel(params.roomType)} onEdit={editStart} />
            <View style={styles.divider} />
            <SummaryRow label="Style" value={capitalize(params.styleId)} onEdit={editStyle} />
            <View style={styles.divider} />
            <SummaryRow label="Colour Palette" value={colourLabel} onEdit={editPreferences} />
            {params.customColorHex ? (
              <View style={styles.inlineSwatchRow}>
                <View style={[styles.inlineSwatch, { backgroundColor: params.customColorHex }]} />
                <Text style={[TYPE.caption, styles.inlineSwatchLabel]}>Custom accent {params.customColorHex}</Text>
              </View>
            ) : null}
            <View style={styles.divider} />
            <SummaryRow label="Materials" value={materialLabel} onEdit={editPreferences} />
            <View style={styles.divider} />
            <SummaryRow label="Mood" value={capitalize(params.mood)} onEdit={editPreferences} />
            <View style={styles.divider} />
            <SummaryRow label="Budget" value={capitalize(params.budget)} onEdit={editPreferences} />
            <View style={styles.divider} />
            <SummaryRow label="Layout" value={layoutInfo?.label} onEdit={editPreferences} />
            {params.notes ? (
              <>
                <View style={styles.divider} />
                <SummaryRow label="Notes" value={params.notes} onEdit={editPreferences} />
              </>
            ) : null}
            {params.roomMapAssetId ? (
              <>
                <View style={styles.divider} />
                <SummaryRow label="Floor Plan" value="Uploaded" onEdit={editPreferences} />
              </>
            ) : null}
          </View>
        </View>

        {errors.length ? (
          <View style={styles.errorBox}>
            {errors.map((e, i) => (
              <Text key={i} style={[TYPE.small, styles.errorText]}>• {e}</Text>
            ))}
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <Pressable onPress={editPreferences} style={styles.backBtn} disabled={submitting}>
            <Text style={styles.backBtnText}>Back</Text>
          </Pressable>
          <Pressable
            onPress={handleGenerate}
            disabled={submitting}
            style={[styles.generateBtn, submitting && styles.generateBtnDisabled]}
          >
            {submitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={COLORS.surface} />
                <Text style={styles.generateBtnText}>Starting…</Text>
              </View>
            ) : (
              <Text style={styles.generateBtnText}>Generate My Designs</Text>
            )}
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  body: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xxl },
  stepLabel: { color: COLORS.accentDark, fontWeight: '700', letterSpacing: 1, marginBottom: SPACE.xs },
  title: { color: COLORS.primary, marginBottom: SPACE.xs },
  subtitle: { color: COLORS.inkMuted, marginBottom: SPACE.xxl, maxWidth: 560 },

  layout: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xxl },
  photoCol: { flexBasis: 260, flexGrow: 1, minWidth: 220, maxWidth: 320 },
  photo: { width: '100%', height: 220, borderRadius: RADIUS.image, backgroundColor: COLORS.surfaceBorder },
  photoPlaceholder: {},

  summaryCard: { flexBasis: 480, flexGrow: 2, minWidth: 280, backgroundColor: COLORS.surface, borderRadius: RADIUS.card, padding: SPACE.xl },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: SPACE.sm, gap: SPACE.md },
  summaryTextCol: { flex: 1 },
  summaryLabel: { color: COLORS.inkMuted, marginBottom: 2 },
  summaryValue: { color: COLORS.ink },
  editLink: { ...TYPE.small, color: COLORS.accentDark, fontWeight: '600', textDecorationLine: 'underline' },
  divider: { height: 1, backgroundColor: COLORS.surfaceBorder },
  inlineSwatchRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingBottom: SPACE.sm },
  inlineSwatch: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  inlineSwatchLabel: { color: COLORS.inkMuted },

  errorBox: { marginTop: SPACE.xl, backgroundColor: 'rgba(192,57,43,0.08)', borderRadius: RADIUS.input, padding: SPACE.lg },
  errorText: { color: COLORS.danger },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.xxxl },
  backBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2 },
  backBtnText: { ...TYPE.bodyMedium, color: COLORS.inkMuted },
  generateBtn: { backgroundColor: COLORS.accent2, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999, minWidth: 220, alignItems: 'center' },
  generateBtnDisabled: { opacity: 0.75 },
  generateBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
});
