import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';
import { humanize, formatScalar } from './resultUtils';

export default function StatCallout({ label, keyName, value }) {
  return (
    <View style={styles.card}>
      <Text style={[SITE_TYPE.caption, styles.label]} numberOfLines={1}>{label || humanize(keyName)}</Text>
      <Text style={[SITE_TYPE.displaySm, styles.value]} numberOfLines={1}>{formatScalar(keyName, value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: 150,
    minWidth: 130,
    backgroundColor: SITE_COLORS.ink,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.lg,
  },
  label: { color: 'rgba(245,241,234,0.72)', marginBottom: SPACE.xs, textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { color: SITE_COLORS.white, fontVariant: ['tabular-nums'] },
});
