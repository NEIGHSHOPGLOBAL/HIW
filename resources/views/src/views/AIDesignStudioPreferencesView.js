import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import Header from '../components/Header';
import { COLORS, TYPE, SPACE, RADIUS, MAX_WIDTH } from '../theme/theme';
import {
  COLOUR_PALETTES,
  MATERIALS,
  MOODS,
  BUDGETS,
  LAYOUTS,
  capitalize,
} from '../controllers/useAIDesignStudioController';
import { uploadAsset } from '../services/aiDesignStudioApi';
import { pickWebFile } from '../components/AIDesignStudio/fileUpload';
import WizardProgress from '../components/AIDesignStudio/WizardProgress';
import Chip from '../components/AIDesignStudio/Chip';

const HEX_RE = /^#[0-9a-f]{6}$/i;

function toggleInArray(arr, value) {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export default function AIDesignStudioPreferencesView({ navigation, route }) {
  const params = route?.params || {};

  const [colourPalettes, setColourPalettes] = useState(params.colourPalettes || []);
  const [customColorHex, setCustomColorHex] = useState(params.customColorHex || '');
  const [materials, setMaterials] = useState(params.materials || []);
  const [mood, setMood] = useState(params.mood || null);
  const [budget, setBudget] = useState(params.budget || null);
  const [layout, setLayout] = useState(params.layout || null);
  const [notes, setNotes] = useState(params.notes || '');
  const [roomMapAssetId, setRoomMapAssetId] = useState(params.roomMapAssetId || null);
  const [roomMapName, setRoomMapName] = useState(params.roomMapAssetId ? 'Floor plan uploaded' : null);
  const [uploadingMap, setUploadingMap] = useState(false);
  const [errors, setErrors] = useState([]);

  const customColorValid = !customColorHex || HEX_RE.test(customColorHex.trim());

  const validate = () => {
    const errs = [];
    if (!colourPalettes.length) errs.push('Choose at least one colour palette.');
    if (!materials.length) errs.push('Choose at least one material.');
    if (!mood) errs.push('Choose a mood.');
    if (!budget) errs.push('Choose a budget.');
    if (!layout) errs.push('Choose a layout preference.');
    if (!customColorValid) errs.push('Custom colour must be a valid hex code, e.g. #C8A27A.');
    return errs;
  };

  const handleUploadFloorPlan = async () => {
    if (Platform.OS !== 'web') return;
    try {
      const file = await pickWebFile('image/jpeg,image/png,image/webp');
      setUploadingMap(true);
      const data = await uploadAsset(file, 'room_map');
      setRoomMapAssetId(data.assetId);
      setRoomMapName(file.name || 'Floor plan uploaded');
    } catch (e) {
      // silent — optional field, user can just skip
    } finally {
      setUploadingMap(false);
    }
  };

  const handleNext = () => {
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    navigation?.navigate?.('AIDesignStudioReview', {
      ...params,
      roomMapAssetId: roomMapAssetId || undefined,
      colourPalettes,
      customColorHex: customColorHex && customColorValid ? customColorHex.trim() : undefined,
      materials,
      mood,
      budget,
      layout,
      notes,
    });
  };

  const handleBack = () => {
    navigation?.navigate?.('AIDesignStudioStyle', { ...params, colourPalettes, materials, mood, budget, layout, notes });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <WizardProgress stage={2} />
        <Text style={[TYPE.caption, styles.stepLabel]}>STYLE & PREFERENCES — STEP 2 OF 2</Text>
        <Text style={[TYPE.displayMd, styles.title]}>Tell us your preferences</Text>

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
        <View style={styles.customColorRow}>
          <Text style={[TYPE.small, styles.customColorLabel]}>Custom accent colour (optional)</Text>
          <TextInput
            value={customColorHex}
            onChangeText={setCustomColorHex}
            placeholder="#C8A27A"
            placeholderTextColor={COLORS.inkMuted}
            style={[styles.hexInput, !customColorValid && styles.hexInputError]}
            maxLength={7}
          />
          {customColorHex && customColorValid ? (
            <View style={[styles.hexPreview, { backgroundColor: customColorHex }]} />
          ) : null}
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
            <Chip key={m} label={capitalize(m)} selected={mood === m} onPress={() => setMood(m)} />
          ))}
        </View>

        <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Budget</Text>
        <View style={styles.wrapRow}>
          {BUDGETS.map((b) => (
            <Chip key={b} label={capitalize(b)} selected={budget === b} onPress={() => setBudget(b)} />
          ))}
        </View>

        <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Layout</Text>
        <View style={styles.layoutCol}>
          {LAYOUTS.map((l) => (
            <Pressable key={l.id} onPress={() => setLayout(l.id)} style={[styles.layoutOption, layout === l.id && styles.layoutOptionSelected]}>
              <View style={[styles.radio, layout === l.id && styles.radioSelected]}>
                {layout === l.id ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={styles.layoutTextCol}>
                <Text style={[TYPE.bodyMedium, styles.layoutLabel]}>{l.label}</Text>
                <Text style={[TYPE.small, styles.layoutHelper]}>{l.helper}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Notes (optional)</Text>
        <TextInput
          value={notes}
          onChangeText={(t) => setNotes(t.slice(0, 1000))}
          placeholder="Anything else the AI should know — e.g. keep the existing sofa, avoid dark colours…"
          placeholderTextColor={COLORS.inkMuted}
          multiline
          maxLength={1000}
          style={styles.notesInput}
        />
        <Text style={[TYPE.caption, styles.notesCounter]}>{notes.length}/1000</Text>

        <Text style={[TYPE.bodySemibold, styles.sectionLabel]}>Floor Plan (optional)</Text>
        <View style={styles.floorPlanRow}>
          <Pressable onPress={handleUploadFloorPlan} disabled={uploadingMap} style={styles.floorPlanBtn}>
            {uploadingMap ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.floorPlanBtnText}>Uploading…</Text>
              </View>
            ) : (
              <Text style={styles.floorPlanBtnText}>{roomMapAssetId ? 'Replace Floor Plan' : 'Upload Floor Plan'}</Text>
            )}
          </Pressable>
          {roomMapAssetId ? <Text style={[TYPE.small, styles.floorPlanStatus]}>✓ {roomMapName}</Text> : (
            <Text style={[TYPE.small, styles.floorPlanSkip]}>Skip — not required</Text>
          )}
        </View>

        {errors.length ? (
          <View style={styles.errorBox}>
            {errors.map((e) => (
              <Text key={e} style={[TYPE.small, styles.errorText]}>• {e}</Text>
            ))}
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <Pressable onPress={handleBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Back</Text>
          </Pressable>
          <Pressable onPress={handleNext} style={styles.nextBtn}>
            <Text style={styles.nextBtnText}>Next: Review</Text>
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
  title: { color: COLORS.primary, marginBottom: SPACE.xl },

  sectionLabel: { color: COLORS.primary, marginTop: SPACE.xl, marginBottom: SPACE.sm },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },

  customColorRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.md },
  customColorLabel: { color: COLORS.inkMuted },
  hexInput: {
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    backgroundColor: COLORS.surface,
    color: COLORS.ink,
    width: 110,
    ...TYPE.small,
  },
  hexInputError: { borderColor: COLORS.danger },
  hexPreview: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: COLORS.surfaceBorder },

  layoutCol: { gap: SPACE.sm },
  layoutOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACE.md,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    padding: SPACE.lg,
    backgroundColor: COLORS.surface,
  },
  layoutOptionSelected: { borderColor: COLORS.accent, backgroundColor: 'rgba(200,162,122,0.08)' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.surfaceBorder, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioSelected: { borderColor: COLORS.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.accent },
  layoutTextCol: { flex: 1 },
  layoutLabel: { color: COLORS.ink },
  layoutHelper: { color: COLORS.inkMuted, marginTop: 2 },

  notesInput: {
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    padding: SPACE.lg,
    backgroundColor: COLORS.surface,
    color: COLORS.ink,
    minHeight: 100,
    textAlignVertical: 'top',
    ...TYPE.body,
  },
  notesCounter: { color: COLORS.inkMuted, textAlign: 'right', marginTop: SPACE.xs },

  floorPlanRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, flexWrap: 'wrap' },
  floorPlanBtn: { borderWidth: 1.5, borderColor: COLORS.surfaceBorder, borderRadius: 999, paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2 },
  floorPlanBtnText: { ...TYPE.small, color: COLORS.primary, fontWeight: '600' },
  floorPlanStatus: { color: COLORS.success, fontWeight: '600' },
  floorPlanSkip: { color: COLORS.inkMuted },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },

  errorBox: { marginTop: SPACE.xl, backgroundColor: 'rgba(192,57,43,0.08)', borderRadius: RADIUS.input, padding: SPACE.lg },
  errorText: { color: COLORS.danger },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.xxxl },
  backBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2 },
  backBtnText: { ...TYPE.bodyMedium, color: COLORS.inkMuted },
  nextBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999 },
  nextBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
});
