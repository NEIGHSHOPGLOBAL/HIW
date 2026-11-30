import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../../theme/theme';

/** Smooth animated pill progress bar, 0-100. A practical substitute for a literal ring. */
export default function ProgressBar({ progress = 0 }) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: Math.max(0, Math.min(100, progress)),
      duration: 450,
      useNativeDriver: false,
    }).start();
  }, [progress, widthAnim]);

  return (
    <View style={styles.track}>
      <Animated.View
        style={[
          styles.fill,
          {
            width: widthAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 14,
    borderRadius: RADIUS.chip,
    backgroundColor: COLORS.surfaceBorder,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.chip,
    backgroundColor: COLORS.accent,
  },
});
