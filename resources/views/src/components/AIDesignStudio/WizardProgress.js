import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE } from '../../theme/theme';

const STAGES = ['Room Type', 'Style & Preferences', 'Generate'];

/** 3-stage wizard stepper shown across Start / Style / Preferences / Review. */
export default function WizardProgress({ stage }) {
  return (
    <View style={styles.row}>
      {STAGES.map((label, i) => {
        const n = i + 1;
        const active = n === stage;
        const done = n < stage;
        return (
          <React.Fragment key={label}>
            <View style={styles.stepItem}>
              <View style={[styles.dot, (active || done) && styles.dotActive]}>
                <Text style={[styles.dotText, (active || done) && styles.dotTextActive]}>
                  {done ? '✓' : n}
                </Text>
              </View>
              <Text style={[TYPE.small, styles.label, active && styles.labelActive]}>{label}</Text>
            </View>
            {n < STAGES.length ? (
              <View style={[styles.connector, done && styles.connectorActive]} />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginBottom: SPACE.xxl },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dotText: { ...TYPE.small, color: COLORS.inkMuted, fontWeight: '600' },
  dotTextActive: { color: COLORS.surface },
  label: { color: COLORS.inkMuted, marginLeft: SPACE.xs },
  labelActive: { color: COLORS.primary, fontWeight: '600' },
  connector: { width: 32, height: 1, backgroundColor: COLORS.surfaceBorder, marginHorizontal: SPACE.sm },
  connectorActive: { backgroundColor: COLORS.accent },
});
