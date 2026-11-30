/**
 * Staggered word-by-word reveal for hero headlines — the same premium
 * entrance treatment used sitewide for display type, without relying on
 * any animation library.
 */

import React from 'react';
import { View, Text } from 'react-native';
import ScrollReveal from './ScrollReveal';

export default function AnimatedHeadline({ text, textStyle, wrapStyle, startDelay = 0, stagger = 70 }) {
  const words = text.split(' ');
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap' }, wrapStyle]}>
      {words.map((word, i) => (
        <ScrollReveal
          key={`${word}-${i}`}
          immediate
          delay={startDelay + i * stagger}
          duration={520}
          distance={16}
          style={{ marginRight: 10, marginBottom: 2 }}
        >
          <Text style={textStyle}>{word}</Text>
        </ScrollReveal>
      ))}
    </View>
  );
}
