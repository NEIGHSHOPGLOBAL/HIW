import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS } from '../../theme/theme';

/** Small pill used for multi-select (colours/materials) and single-select (mood/budget) groups. */
export default function Chip({ label, dot, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[TYPE.small, styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    borderRadius: RADIUS.chip,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
  },
  chipSelected: { borderColor: COLORS.accent, backgroundColor: 'rgba(200,162,122,0.12)' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { color: COLORS.ink, fontWeight: '500' },
  labelSelected: { color: COLORS.primary, fontWeight: '700' },
});
