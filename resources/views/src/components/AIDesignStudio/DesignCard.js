import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../../theme/theme';
import PaletteDots from './PaletteDots';

/** A single generated design concept card used on the Results grid. */
export default function DesignCard({ design, onViewDetails, onPlayground }) {
  const [hover, setHover] = useState(false);

  return (
    <View
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={[styles.card, hover ? SHADOW.cardHover : SHADOW.card]}
    >
      <Image source={{ uri: design.imageUrl }} style={styles.image} resizeMode="cover" />
      {design.badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{design.badge}</Text>
        </View>
      ) : null}
      <View style={styles.body}>
        <Text style={[TYPE.bodySemibold, styles.title]} numberOfLines={1}>
          {design.title}
        </Text>
        {design.description ? (
          <Text style={[TYPE.small, styles.desc]} numberOfLines={2}>
            {design.description}
          </Text>
        ) : null}
        <PaletteDots colors={design.colors} />
        <View style={styles.actions}>
          <Pressable style={[styles.actionBtn, styles.actionPrimary]} onPress={onViewDetails}>
            <Text style={styles.actionPrimaryText}>View Details</Text>
          </Pressable>
          <Pressable style={[styles.actionBtn, styles.actionSecondary]} onPress={onPlayground}>
            <Text style={styles.actionSecondaryText}>Playground</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: 300,
    flexGrow: 1,
    minWidth: 260,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 220, backgroundColor: COLORS.surfaceBorder },
  badge: {
    position: 'absolute',
    top: SPACE.md,
    left: SPACE.md,
    backgroundColor: 'rgba(31,58,51,0.85)',
    borderRadius: 999,
    paddingHorizontal: SPACE.md,
    paddingVertical: 4,
  },
  badgeText: { ...TYPE.caption, color: COLORS.surface, fontWeight: '600' },
  body: { padding: SPACE.lg, gap: SPACE.sm },
  title: { color: COLORS.primary },
  desc: { color: COLORS.inkMuted },
  actions: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.xs, flexWrap: 'wrap' },
  actionBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm, borderRadius: 999 },
  actionPrimary: { backgroundColor: COLORS.primary },
  actionPrimaryText: { ...TYPE.small, color: COLORS.surface, fontWeight: '600' },
  actionSecondary: { borderWidth: 1.5, borderColor: COLORS.surfaceBorder, backgroundColor: 'transparent' },
  actionSecondaryText: { ...TYPE.small, color: COLORS.primary, fontWeight: '600' },
});
