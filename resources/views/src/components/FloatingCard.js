/**
 * A rotated, shadowed card used in hero/feature collages — the floating
 * overlapping-card visual language, built from our own content instead of
 * app screenshots.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { RADIUS, SHADOW } from '../theme/theme';

export default function FloatingCard({ children, style, rotate = 0 }) {
  return (
    <View style={[styles.card, { transform: [{ rotate: `${rotate}deg` }] }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 14,
    ...SHADOW.cardHover,
  },
});
