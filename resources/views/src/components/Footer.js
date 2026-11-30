import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE, MAX_WIDTH } from '../theme/theme';

export default function Footer() {
  return (
    <View style={styles.root}>
      <View style={styles.inner}>
        <Text style={[TYPE.bodySemibold, styles.brand]}>Home Interiors World</Text>
        <Text style={[TYPE.small, styles.line]}>AI Design Studio · Smart Calculator · Designer & Architect Marketplace</Text>
        <Text style={[TYPE.caption, styles.copy]}>© {new Date().getFullYear()} Home Interiors World. All rights reserved.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: COLORS.primary, paddingVertical: SPACE.xxxl },
  inner: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, alignItems: 'flex-start' },
  brand: { color: COLORS.surface, marginBottom: SPACE.sm },
  line: { color: 'rgba(250,247,242,0.75)', marginBottom: SPACE.lg },
  copy: { color: 'rgba(250,247,242,0.5)' },
});
