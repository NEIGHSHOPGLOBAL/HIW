/**
 * Placeholder screen used by AppNavigator for routes whose real screen is
 * still being built by another workstream. Replace the view file, not this.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Header from './Header';
import { COLORS, TYPE, SPACE } from '../theme/theme';

export default function ComingSoon({ title = 'Coming soon', navigation }) {
  return (
    <View style={styles.root}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <Text style={[TYPE.displayMd, styles.title]}>{title}</Text>
        <Text style={[TYPE.body, styles.subtitle]}>This screen is being built.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background, minHeight: '100%' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACE.xxxl },
  title: { color: COLORS.primary, marginBottom: SPACE.sm },
  subtitle: { color: COLORS.inkMuted },
});
