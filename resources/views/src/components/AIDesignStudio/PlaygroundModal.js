import React, { useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../../theme/theme';
import {
  STYLE_IDS,
  COLOUR_PALETTES,
  MATERIALS,
  MOODS,
  BUDGETS,
  capitalize,
} from '../../controllers/useAIDesignStudioController';
import { regenerateDesign } from '../../services/aiDesignStudioApi';
import Chip from './Chip';

function toggleInArray(arr, value) {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

/**
 * Non-destructive "tweak & regenerate" modal. Lets the user optionally override
 * style/colour/material/mood/budget for a given design, then POSTs the regenerate
 * endpoint. The backend always returns a brand-new design row — parent appends it.
 */
export default function PlaygroundModal({ visible, onClose, design, jobId, onRegenerated }) {
  const [styleId, setStyleId] = useState(null); // null = keep current style
  const [colourPalettes, setColourPalettes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [mood, setMood] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reset = () => {
    setStyleId(null);
    setColourPalettes([]);
    setMaterials([]);
    setMood(null);
    setBudget(null);
    setError(null);
  };

  const handleClose = () => {
    if (loading) return;
    reset();
    onClose?.();
  };

  const handleRegenerate = async () => {
    if (!design?.id || !jobId) return;
    setLoading(true);
    setError(null);
    try {
      const overrides = {};
      if (styleId) overrides.styleId = styleId;
      const preferences = {};
      if (colourPalettes.length) preferences.colourPalettes = colourPalettes;
      if (materials.length) preferences.materials = materials;
      if (mood) preferences.mood = mood;
      if (budget) preferences.budget = budget;
      if (Object.keys(preferences).length) overrides.preferences = preferences;

      const newDesign = await regenerateDesign(jobId, design.id, overrides);
      onRegenerated?.(newDesign);
      reset();
      onClose?.();
    } catch (e) {
      setError(
        e?.response?.data?.error?.message ||
          e?.response?.data?.message ||
          'Could not regenerate this design. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, SHADOW.cardHover]}>
          <View style={styles.header}>
            <Text style={[TYPE.displaySm, styles.title]}>Playground</Text>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </Pressable>
          </View>
          <Text style={[TYPE.small, styles.subtitle]}>
            Tweak this design and generate a fresh variation — your original stays untouched.
          </Text>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Style</Text>
            <View style={styles.wrapRow}>
              <Chip label="Keep current" selected={!styleId} onPress={() => setStyleId(null)} />
              {STYLE_IDS.map((s) => (
                <Chip key={s} label={capitalize(s)} selected={styleId === s} onPress={() => setStyleId(s)} />
              ))}
            </View>

            <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Colour Palette</Text>
            <View style={styles.wrapRow}>
              {COLOUR_PALETTES.map((c) => (
                <Chip
                  key={c.id}
                  label={c.label}
                  dot={c.hex}
                  selected={colourPalettes.includes(c.id)}
                  onPress={() => setColourPalettes((prev) => toggleInArray(prev, c.id))}
                />
              ))}
            </View>

            <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Materials</Text>
            <View style={styles.wrapRow}>
              {MATERIALS.map((m) => (
                <Chip
                  key={m}
                  label={capitalize(m)}
                  selected={materials.includes(m)}
                  onPress={() => setMaterials((prev) => toggleInArray(prev, m))}
                />
              ))}
            </View>

            <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Mood</Text>
            <View style={styles.wrapRow}>
              {MOODS.map((m) => (
                <Chip key={m} label={capitalize(m)} selected={mood === m} onPress={() => setMood(mood === m ? null : m)} />
              ))}
            </View>

            <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Budget</Text>
            <View style={styles.wrapRow}>
              {BUDGETS.map((b) => (
                <Chip key={b} label={capitalize(b)} selected={budget === b} onPress={() => setBudget(budget === b ? null : b)} />
              ))}
            </View>

            {error ? <Text style={[TYPE.small, styles.error]}>{error}</Text> : null}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.cancelBtn} onPress={handleClose} disabled={loading}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.regenBtn, loading && styles.regenBtnDisabled]}
              onPress={handleRegenerate}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={COLORS.surface} />
                  <Text style={styles.regenBtnText}>Generating… (~15-30s)</Text>
                </View>
              ) : (
                <Text style={styles.regenBtnText}>Regenerate</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(16,28,24,0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACE.xl,
  },
  card: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.xl,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: COLORS.primary },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  closeBtnText: { color: COLORS.inkMuted, fontWeight: '700' },
  subtitle: { color: COLORS.inkMuted, marginTop: SPACE.sm, marginBottom: SPACE.md },
  scroll: { maxHeight: 420 },
  scrollContent: { paddingBottom: SPACE.md },
  sectionLabel: { color: COLORS.primary, marginTop: SPACE.lg, marginBottom: SPACE.sm },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  error: { color: COLORS.danger, marginTop: SPACE.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACE.md,
    marginTop: SPACE.lg,
    paddingTop: SPACE.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  cancelBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2, borderRadius: 999 },
  cancelBtnText: { ...TYPE.small, color: COLORS.inkMuted, fontWeight: '600' },
  regenBtn: {
    backgroundColor: COLORS.accent2,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.sm + 2,
    borderRadius: 999,
    minWidth: 140,
    alignItems: 'center',
  },
  regenBtnDisabled: { opacity: 0.75 },
  regenBtnText: { ...TYPE.small, color: COLORS.surface, fontWeight: '700' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
});
