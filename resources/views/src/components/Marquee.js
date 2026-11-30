/**
 * Infinite horizontal auto-scroll strip. Content is duplicated once and the
 * whole track is translated by exactly one copy's width on a seamless loop
 * (Animated.loop resets instantly between iterations, so the seam is
 * invisible) — no CSS classes, just RN's own Animated + onLayout.
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS, TYPE, SPACE } from '../theme/theme';

export default function Marquee({ items, duration = 32 }) {
  const doubled = [...items, ...items];
  const translateX = useRef(new Animated.Value(0)).current;
  const [halfWidth, setHalfWidth] = useState(0);

  const onTrackLayout = (e) => {
    const w = e.nativeEvent.layout.width / 2;
    if (w > 0 && Math.abs(w - halfWidth) > 1) setHalfWidth(w);
  };

  useEffect(() => {
    if (!halfWidth) return undefined;
    translateX.setValue(0);
    const anim = Animated.loop(
      Animated.timing(translateX, {
        toValue: -halfWidth,
        duration: duration * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    anim.start();
    return () => anim.stop();
  }, [halfWidth, duration, translateX]);

  return (
    <View style={styles.viewport}>
      <Animated.View style={[styles.track, { transform: [{ translateX }] }]} onLayout={onTrackLayout}>
        {doubled.map((item, i) => (
          <View key={`${item}-${i}`} style={styles.pill}>
            <View style={styles.dot} />
            <Text style={[TYPE.small, styles.label]}>{item}</Text>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { overflow: 'hidden', width: '100%' },
  track: { flexDirection: 'row' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    marginRight: SPACE.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: COLORS.surface,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent2 },
  label: { color: COLORS.ink, fontWeight: '500' },
});
