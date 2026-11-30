import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/theme';

/** Row of small colour swatches from a design's `colors` array. */
export default function PaletteDots({ colors = [], size = 16 }) {
  if (!colors.length) return null;
  return (
    <View style={styles.row}>
      {colors.slice(0, 4).map((c, i) => (
        <View
          key={`${c}-${i}`}
          style={[
            styles.dot,
            { width: size, height: size, borderRadius: size / 2, backgroundColor: c || COLORS.surfaceBorder },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  dot: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
});
