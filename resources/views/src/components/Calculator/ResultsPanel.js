import React from 'react';
import { View, Text, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';
import StatCallout from './StatCallout';
import { toRows, pickStatKeys, STAT_HINTS } from './resultUtils';

/**
 * Generic sticky results panel (blueprint "Calculator layout": left inputs,
 * right sticky result panel) — renders whatever `results` object the
 * backend returned for the active tool: a few large stat callouts up top
 * (best-effort match against STAT_HINTS for the tool) followed by a plain
 * label/value detail list for every other field.
 */
export default function ResultsPanel({ toolKey, title = 'Results', results, loading, error, emptyHint, sticky = true, maxStats = 3 }) {
  const stats = results ? pickStatKeys(results, STAT_HINTS[toolKey] || [], maxStats) : [];
  const rows = results ? toRows(results).filter((r) => !stats.includes(r.key)) : [];

  return (
    <View style={sticky ? styles.sticky : styles.notSticky}>
      <View style={styles.card}>
        <Text style={[SITE_TYPE.bodySemibold, styles.title]}>{title}</Text>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={SITE_COLORS.brown} />
            <Text style={[SITE_TYPE.small, styles.centerText]}>Calculating…</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={[SITE_TYPE.small, styles.errorText]}>{error}</Text>
          </View>
        ) : !results ? (
          <View style={styles.centerState}>
            <Text style={[SITE_TYPE.small, styles.centerText]}>{emptyHint || 'Fill in the inputs and save to see results here.'}</Text>
          </View>
        ) : (
          <>
            {stats.length > 0 && (
              <View style={styles.statsRow}>
                {stats.map((key) => (
                  <StatCallout key={key} keyName={key} value={results[key]} />
                ))}
              </View>
            )}
            <View style={styles.rows}>
              {rows.map((row) => (
                <View key={row.key} style={styles.row}>
                  <Text style={[SITE_TYPE.small, styles.rowLabel]} numberOfLines={1}>{row.label}</Text>
                  <Text style={[SITE_TYPE.bodyMedium, styles.rowValue]} numberOfLines={1}>{row.value}</Text>
                </View>
              ))}
              {rows.length === 0 && stats.length === 0 && (
                <Text style={[SITE_TYPE.small, styles.centerText]}>No result fields returned.</Text>
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sticky: Platform.OS === 'web' ? { position: 'sticky', top: SPACE.xl, alignSelf: 'flex-start' } : {},
  notSticky: { width: '100%' },
  card: {
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    padding: SPACE.xl,
  },
  title: { color: SITE_COLORS.ink, marginBottom: SPACE.lg },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md, marginBottom: SPACE.lg },
  rows: { gap: SPACE.xs },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACE.sm,
    borderBottomWidth: 1,
    borderBottomColor: SITE_COLORS.line,
    gap: SPACE.md,
  },
  rowLabel: { color: SITE_COLORS.muted, flexShrink: 1 },
  rowValue: { color: SITE_COLORS.ink, fontVariant: ['tabular-nums'], textAlign: 'right' },
  centerState: { alignItems: 'center', paddingVertical: SPACE.xl, gap: SPACE.sm },
  centerText: { color: SITE_COLORS.muted, textAlign: 'center' },
  errorText: { color: SITE_COLORS.danger, textAlign: 'center' },
});
