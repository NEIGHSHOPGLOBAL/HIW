import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SPACE, MAX_WIDTH, formatINR } from '../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../theme/siteTheme';
import { getDefaultRateCard } from '../services/calculatorApi';
import { humanize } from '../components/Calculator/resultUtils';

/**
 * "My Rates" — read-only display of the default rate card for a city, with
 * an optional local "what-if" override of the value column (not persisted —
 * full rate-card editing isn't in the backend contract yet).
 */
export default function CalculatorRatesView({ navigation }) {
  const [city, setCity] = useState('Bangalore');
  const [rateCard, setRateCard] = useState(null);
  const [overrides, setOverrides] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (forCity) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDefaultRateCard(forCity);
      setRateCard(data);
      setOverrides({});
    } catch (e) {
      setError('Could not load the rate card right now. The calculator service may still be starting up — try again shortly.');
      setRateCard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = rateCard?.items || [];

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation?.navigate?.('Calculator')} style={styles.backLink}>
          <Text style={styles.backLinkText}>← Calculator</Text>
        </Pressable>
        <Text style={[SITE_TYPE.bodySemibold, styles.topBarTitle]}>My Rates</Text>
        <View style={{ width: 110 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Default Rate Card</Text>
        <Text style={[SITE_TYPE.body, styles.subtitle]}>
          Reference rates used across the calculator tools, by city. Adjusting a value below previews a
          "what-if" locally — it does not save to your rate card.
        </Text>

        <View style={styles.cityRow}>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="City, e.g. Bangalore"
            placeholderTextColor={SITE_COLORS.muted}
            style={styles.cityInput}
            onSubmitEditing={() => load(city)}
          />
          <Pressable onPress={() => load(city)} style={({ pressed }) => [styles.loadBtn, pressed && styles.loadBtnPressed]}>
            <Text style={styles.loadBtnText}>Load</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={SITE_COLORS.brown} />
            <Text style={[SITE_TYPE.small, styles.centerText]}>Loading rate card…</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={[SITE_TYPE.small, styles.errorText]}>{error}</Text>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={[SITE_TYPE.small, styles.centerText]}>No rate card found for "{city}" yet.</Text>
          </View>
        ) : (
          <View style={styles.table}>
            <View style={[styles.row, styles.headerRow]}>
              <Text style={[SITE_TYPE.caption, styles.headerCell, styles.colItem]}>Item</Text>
              <Text style={[SITE_TYPE.caption, styles.headerCell, styles.colUnit]}>Unit</Text>
              <Text style={[SITE_TYPE.caption, styles.headerCell, styles.colValue]}>Value</Text>
              <Text style={[SITE_TYPE.caption, styles.headerCell, styles.colMarket]}>Market Range</Text>
            </View>
            {items.map((item, idx) => {
              const key = `${item.tool_key || ''}-${item.label || idx}`;
              const overridden = overrides[key];
              return (
                <View key={key} style={styles.row}>
                  <View style={styles.colItem}>
                    <Text style={[SITE_TYPE.bodyMedium, styles.itemLabel]}>{item.label || humanize(item.tool_key)}</Text>
                    {item.tool_key ? <Text style={[SITE_TYPE.caption, styles.itemTool]}>{humanize(item.tool_key)}</Text> : null}
                  </View>
                  <Text style={[SITE_TYPE.small, styles.colUnit, styles.cellText]}>{item.unit || '—'}</Text>
                  <TextInput
                    value={overridden !== undefined ? String(overridden) : item.value !== undefined && item.value !== null ? String(item.value) : ''}
                    onChangeText={(v) => setOverrides((prev) => ({ ...prev, [key]: v }))}
                    keyboardType="numeric"
                    style={[styles.colValue, styles.valueInput]}
                  />
                  <Text style={[SITE_TYPE.small, styles.colMarket, styles.cellText]}>
                    {item.market_min != null && item.market_max != null
                      ? `${formatINR(item.market_min)} – ${formatINR(item.market_max)}`
                      : '—'}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory, minHeight: '100%' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SITE_COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.md,
  },
  backLink: { width: 110 },
  backLinkText: { ...SITE_TYPE.small, color: SITE_COLORS.brown, fontWeight: '700' },
  topBarTitle: { color: SITE_COLORS.ink },

  content: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xxl },
  title: { ...SITE_TYPE.displayMd, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { color: SITE_COLORS.muted, fontSize: 14, maxWidth: 640, marginBottom: SPACE.xl },

  cityRow: { flexDirection: 'row', gap: SPACE.sm, marginBottom: SPACE.xl, maxWidth: 420 },
  cityInput: {
    flexGrow: 1,
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    fontFamily: SITE_TYPE.body.fontFamily,
    color: SITE_COLORS.ink,
  },
  loadBtn: { backgroundColor: SITE_COLORS.ink, paddingHorizontal: SPACE.lg, justifyContent: 'center' },
  loadBtnPressed: { opacity: 0.85 },
  loadBtnText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },

  table: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACE.lg, paddingVertical: SPACE.md, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line, gap: SPACE.sm },
  headerRow: { backgroundColor: SITE_COLORS.sand + '40' },
  headerCell: { color: SITE_COLORS.muted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  colItem: { flexBasis: 220, flexGrow: 2, minWidth: 160 },
  colUnit: { flexBasis: 90, flexGrow: 0.5, minWidth: 70 },
  colValue: { flexBasis: 110, flexGrow: 0.6, minWidth: 90 },
  colMarket: { flexBasis: 170, flexGrow: 1, minWidth: 140 },
  itemLabel: { color: SITE_COLORS.ink },
  itemTool: { color: SITE_COLORS.brown, marginTop: 2 },
  cellText: { color: SITE_COLORS.ink, fontVariant: ['tabular-nums'] },
  valueInput: {
    backgroundColor: SITE_COLORS.ivory,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 6,
    color: SITE_COLORS.ink,
    fontVariant: ['tabular-nums'],
  },

  centerState: { alignItems: 'center', paddingVertical: SPACE.huge, gap: SPACE.md },
  centerText: { color: SITE_COLORS.muted },
  errorText: { color: SITE_COLORS.danger, textAlign: 'center' },
});
