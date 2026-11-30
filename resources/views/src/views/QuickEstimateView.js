import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SPACE, formatINR } from '../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../theme/siteTheme';
import { quickEstimate } from '../services/calculatorApi';

const BUDGET_BANDS = [
  { value: 'budget', label: 'Budget' },
  { value: 'mid', label: 'Mid-range' },
  { value: 'premium', label: 'Premium' },
  { value: 'luxury', label: 'Luxury' },
];

const FINISH_LEVELS = [
  { value: 'basic', label: 'Basic' },
  { value: 'standard', label: 'Standard' },
  { value: 'premium', label: 'Premium' },
];

const SQFT_PER_BEDROOM = 450;

function Stepper({ value, onChange, min = 1, max = 20 }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}>
        <Text style={styles.stepBtnText}>−</Text>
      </Pressable>
      <Text style={[SITE_TYPE.bodySemibold, styles.stepValue]}>{value}</Text>
      <Pressable onPress={() => onChange(Math.min(max, value + 1))} style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}>
        <Text style={styles.stepBtnText}>+</Text>
      </Pressable>
    </View>
  );
}

function ChipRow({ options, value, onChange }) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.chipPressed]}
          >
            <Text style={[SITE_TYPE.small, styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function QuickEstimateView({ navigation }) {
  const [areaMode, setAreaMode] = useState('sqft'); // 'sqft' | 'bhk'
  const [carpetAreaInput, setCarpetAreaInput] = useState('1200');
  const [bhkCount, setBhkCount] = useState(2);
  const [city, setCity] = useState('Bangalore');
  const [budgetBand, setBudgetBand] = useState('mid');
  const [finishLevel, setFinishLevel] = useState('standard');
  const [roomCount, setRoomCount] = useState(3);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const effectiveCarpetArea = areaMode === 'bhk' ? bhkCount * SQFT_PER_BEDROOM : Number(carpetAreaInput) || 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        carpetArea: effectiveCarpetArea,
        bhkCount: areaMode === 'bhk' ? bhkCount : undefined,
        city: city.trim() || 'Bangalore',
        budgetBand,
        finishLevel,
        roomCount,
      };
      const data = await quickEstimate(payload);
      setResult(data || {});
    } catch (e) {
      setError('We could not reach the estimator right now. Please try again in a moment — or open the full calculator for a detailed quote.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  // Backend contract (QuickEstimateService.estimate): { carpetArea, city,
  // budgetBand, finishLevel, roomCount, ratePerSqft, estimate: {low, point, high}, disclaimer }
  const estimateLow = result?.estimate?.low;
  const estimateHigh = result?.estimate?.high;

  const assumptions = result
    ? [
        `Carpet area used: ${Number(result.carpetArea || 0).toLocaleString('en-IN')} sqft`,
        `Rate applied: ${formatINR(result.ratePerSqft)} / sqft (${result.budgetBand} band)`,
        `Finish level: ${result.finishLevel}`,
        ...(result.roomCount ? [`Rooms needing work: ${result.roomCount}`] : []),
      ]
    : [];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />

      <View style={styles.section}>
        <Text style={styles.eyebrow}>Smart Calculator</Text>
        <Text style={styles.title}>Quick Estimate</Text>
        <Text style={[SITE_TYPE.body, styles.subtitle]}>
          Answer five quick questions and get a realistic interior budget range in seconds — no login needed.
        </Text>

        {!result ? (
          <View style={styles.formCard}>
            {/* Q1 — area */}
            <Text style={styles.qLabel}>1. How big is your space?</Text>
            <ChipRow
              options={[{ value: 'sqft', label: 'I know my sqft' }, { value: 'bhk', label: 'Just tell me BHK' }]}
              value={areaMode}
              onChange={setAreaMode}
            />
            {areaMode === 'sqft' ? (
              <TextInput
                value={carpetAreaInput}
                onChangeText={setCarpetAreaInput}
                keyboardType="numeric"
                placeholder="Carpet area in sqft"
                placeholderTextColor={SITE_COLORS.muted}
                style={styles.input}
              />
            ) : (
              <View style={styles.stepperRow}>
                <Text style={[SITE_TYPE.small, styles.stepperLabel]}>Bedrooms (BHK)</Text>
                <Stepper value={bhkCount} onChange={setBhkCount} min={1} max={10} />
                <Text style={[SITE_TYPE.caption, styles.hint]}>≈ {(bhkCount * SQFT_PER_BEDROOM).toLocaleString('en-IN')} sqft</Text>
              </View>
            )}

            {/* Q2 — city */}
            <Text style={styles.qLabel}>2. Which city?</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor={SITE_COLORS.muted}
              style={styles.input}
            />

            {/* Q3 — budget band */}
            <Text style={styles.qLabel}>3. What's your budget band?</Text>
            <ChipRow options={BUDGET_BANDS} value={budgetBand} onChange={setBudgetBand} />

            {/* Q4 — finish level */}
            <Text style={styles.qLabel}>4. What finish level do you want?</Text>
            <ChipRow options={FINISH_LEVELS} value={finishLevel} onChange={setFinishLevel} />

            {/* Q5 — room count */}
            <Text style={styles.qLabel}>5. How many rooms need work?</Text>
            <Stepper value={roomCount} onChange={setRoomCount} min={1} max={15} />

            {error ? <Text style={[SITE_TYPE.small, styles.errorText]}>{error}</Text> : null}

            <Pressable onPress={handleSubmit} disabled={submitting} style={({ pressed }) => [styles.submitBtn, pressed && styles.submitPressed, submitting && styles.disabled]}>
              {submitting ? <ActivityIndicator color={SITE_COLORS.white} /> : <Text style={styles.submitText}>Get My Estimate</Text>}
            </Pressable>
          </View>
        ) : (
          <View style={styles.resultCard}>
            <Text style={styles.resultEyebrow}>ESTIMATED BUDGET</Text>
            <Text style={styles.resultValue}>
              {estimateLow != null && estimateHigh != null
                ? `${formatINR(estimateLow)} – ${formatINR(estimateHigh)}`
                : 'Estimate unavailable'}
            </Text>
            <Text style={[SITE_TYPE.small, styles.resultCity]}>{result.city || city}</Text>

            {assumptions.length > 0 && (
              <View style={styles.assumptions}>
                <Text style={[SITE_TYPE.bodySemibold, styles.assumptionsTitle]}>Assumptions</Text>
                {assumptions.map((a, i) => (
                  <Text key={i} style={[SITE_TYPE.small, styles.assumptionLine]}>• {a}</Text>
                ))}
              </View>
            )}
            {result.disclaimer ? <Text style={[SITE_TYPE.caption, styles.disclaimer]}>{result.disclaimer}</Text> : null}

            <View style={styles.resultActions}>
              <Pressable onPress={() => navigation?.navigate?.('Calculator')} style={({ pressed }) => [styles.submitBtn, pressed && styles.submitPressed]}>
                <Text style={styles.submitText}>Get a Detailed Quote</Text>
              </Pressable>
              <Pressable disabled style={[styles.disabledBtn]}>
                <Text style={styles.disabledBtnText}>Connect with an Expert — Coming soon</Text>
              </Pressable>
            </View>
            <Pressable onPress={reset} style={styles.againLink}>
              <Text style={styles.againLinkText}>Try another estimate</Text>
            </Pressable>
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
  section: { maxWidth: 720, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 100 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm, textAlign: 'center' },
  title: { ...SITE_TYPE.displayLg, color: SITE_COLORS.ink, marginBottom: SPACE.sm, textAlign: 'center' },
  subtitle: { color: SITE_COLORS.muted, fontSize: 14, textAlign: 'center', marginBottom: SPACE.xxl },

  formCard: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xl },
  qLabel: { ...SITE_TYPE.bodySemibold, fontSize: 14, color: SITE_COLORS.ink, marginBottom: SPACE.sm, marginTop: SPACE.lg },

  input: {
    backgroundColor: SITE_COLORS.ivory,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    fontFamily: SITE_TYPE.body.fontFamily,
    fontSize: 14,
    color: SITE_COLORS.ink,
  },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginBottom: SPACE.sm },
  chip: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm, backgroundColor: SITE_COLORS.ivory, borderWidth: 1, borderColor: SITE_COLORS.line, transitionDuration: '200ms' },
  chipActive: { backgroundColor: SITE_COLORS.ink, borderColor: SITE_COLORS.ink },
  chipPressed: { opacity: 0.85 },
  chipText: { color: SITE_COLORS.ink },
  chipTextActive: { color: SITE_COLORS.white, fontWeight: '700' },

  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, flexWrap: 'wrap' },
  stepperLabel: { color: SITE_COLORS.muted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  stepBtn: { width: 36, height: 36, backgroundColor: SITE_COLORS.ink, alignItems: 'center', justifyContent: 'center' },
  stepBtnPressed: { opacity: 0.85 },
  stepBtnText: { color: SITE_COLORS.white, fontSize: 18, fontWeight: '700' },
  stepValue: { color: SITE_COLORS.ink, minWidth: 28, textAlign: 'center' },
  hint: { color: SITE_COLORS.brown },

  errorText: { color: SITE_COLORS.danger, marginTop: SPACE.lg, textAlign: 'center' },

  submitBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: SPACE.md, alignItems: 'center', marginTop: SPACE.xl, transitionDuration: '200ms' },
  submitPressed: { opacity: 0.85 },
  disabled: { opacity: 0.6 },
  submitText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },

  resultCard: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xxl, alignItems: 'center' },
  resultEyebrow: { color: SITE_COLORS.brown, fontWeight: '700', letterSpacing: 1.5, marginBottom: SPACE.sm, fontSize: 10, textTransform: 'uppercase' },
  resultValue: { ...SITE_TYPE.displayLg, color: SITE_COLORS.ink, textAlign: 'center', marginBottom: SPACE.xs, fontVariant: ['tabular-nums'] },
  resultCity: { color: SITE_COLORS.muted, marginBottom: SPACE.lg },
  assumptions: { width: '100%', backgroundColor: SITE_COLORS.ivory, padding: SPACE.lg, marginBottom: SPACE.lg },
  assumptionsTitle: { color: SITE_COLORS.ink, marginBottom: SPACE.sm, fontSize: 14 },
  assumptionLine: { color: SITE_COLORS.muted, marginBottom: 4 },
  disclaimer: { color: SITE_COLORS.muted, textAlign: 'center', marginBottom: SPACE.lg, fontStyle: 'italic' },
  resultActions: { width: '100%', gap: SPACE.sm },
  disabledBtn: { borderWidth: 1, borderColor: SITE_COLORS.line, paddingVertical: SPACE.md, alignItems: 'center' },
  disabledBtnText: { ...SITE_TYPE.small, color: SITE_COLORS.muted },
  againLink: { marginTop: SPACE.lg },
  againLinkText: { ...SITE_TYPE.small, color: SITE_COLORS.brown, fontWeight: '700' },
});
