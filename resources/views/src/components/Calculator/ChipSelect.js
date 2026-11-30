import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';

/** Chip-row select used in place of a native <select> (no picker dependency). */
export default function ChipSelect({ label, options = [], value, onChange }) {
  return (
    <View style={styles.wrap}>
      <Text style={[SITE_TYPE.small, styles.label]}>{label}</Text>
      <View style={styles.row}>
        {options.map((opt) => {
          const optValue = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          const active = value === optValue;
          return (
            <Pressable
              key={optValue}
              onPress={() => onChange(optValue)}
              style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.chipPressed]}
            >
              <Text style={[SITE_TYPE.small, styles.chipText, active && styles.chipTextActive]}>{optLabel}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: SPACE.md, flexGrow: 1, minWidth: 200 },
  label: { color: SITE_COLORS.muted, fontWeight: '700', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: SPACE.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xs },
  chip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs + 2,
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    transitionDuration: '200ms',
  },
  chipActive: { backgroundColor: SITE_COLORS.ink, borderColor: SITE_COLORS.ink },
  chipPressed: { opacity: 0.85 },
  chipText: { color: SITE_COLORS.ink },
  chipTextActive: { color: SITE_COLORS.white, fontWeight: '700' },
});
