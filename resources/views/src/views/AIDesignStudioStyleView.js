import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Header from '../components/Header';
import { COLORS, TYPE, SPACE, MAX_WIDTH } from '../theme/theme';
import { STYLE_IDS, STYLE_SWATCHES, capitalize } from '../controllers/useAIDesignStudioController';
import WizardProgress from '../components/AIDesignStudio/WizardProgress';
import OptionCard from '../components/AIDesignStudio/OptionCard';

export default function AIDesignStudioStyleView({ navigation, route }) {
  const params = route?.params || {};
  const [styleId, setStyleId] = useState(params.styleId || null);

  const handleBack = () => {
    navigation?.navigate?.('AIDesignStudioStart', params);
  };

  const handleNext = () => {
    if (!styleId) return;
    navigation?.navigate?.('AIDesignStudioPreferences', { ...params, styleId });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <WizardProgress stage={2} />
        <Text style={[TYPE.caption, styles.stepLabel]}>STYLE & PREFERENCES — STEP 1 OF 2</Text>
        <Text style={[TYPE.displayMd, styles.title]}>Which style speaks to you?</Text>
        <Text style={[TYPE.body, styles.subtitle]}>Pick the overall design language for your space.</Text>

        <View style={styles.grid}>
          {STYLE_IDS.map((s) => (
            <OptionCard
              key={s}
              label={capitalize(s)}
              swatch={STYLE_SWATCHES[s]}
              selected={styleId === s}
              onPress={() => setStyleId(s)}
            />
          ))}
        </View>

        <View style={styles.footerRow}>
          <Pressable onPress={handleBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Back</Text>
          </Pressable>
          <Pressable onPress={handleNext} disabled={!styleId} style={[styles.nextBtn, !styleId && styles.nextBtnDisabled]}>
            <Text style={styles.nextBtnText}>Next: Preferences</Text>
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
  subtitle: { color: COLORS.inkMuted, marginBottom: SPACE.xxl },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.xxxl },
  backBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2 },
  backBtnText: { ...TYPE.bodyMedium, color: COLORS.inkMuted },
  nextBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
});
