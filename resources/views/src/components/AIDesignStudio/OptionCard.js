import React, { useState } from 'react';
import { Pressable, View, Text, StyleSheet, Image } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../../theme/theme';

/**
 * Generic selectable option card used for Room Type and Style grids.
 * Pass either `icon` (emoji) or `swatch` (single hex or [hex, hex] two-tone pair).
 */
export default function OptionCard({ label, icon, image, swatch, selected, onPress }) {
  const [hover, setHover] = useState(false);
  const swatchColors = Array.isArray(swatch) ? swatch : swatch ? [swatch, swatch] : null;

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={[styles.card, image && styles.imageCard, selected && styles.cardSelected, hover && !selected ? SHADOW.cardHover : SHADOW.card]}
    >
      {image ? (
        <View style={styles.imageWrap}>
          <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
          <View style={styles.imageShade} />
        </View>
      ) : null}
      {swatchColors ? (
        <View style={styles.swatchWrap}>
          <View style={[styles.swatchHalf, { backgroundColor: swatchColors[0] }]} />
          <View style={[styles.swatchHalf, { backgroundColor: swatchColors[1] }]} />
        </View>
      ) : null}
      {icon && !image ? <Text style={styles.icon}>{icon}</Text> : null}
      <View style={image ? styles.imageLabelWrap : null}>
        <Text style={[TYPE.bodyMedium, styles.label, selected && styles.labelSelected]}>{label}</Text>
        {image ? <Text style={styles.helper}>Select this room</Text> : null}
      </View>
      {selected ? (
        <View style={styles.check}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: 160,
    flexGrow: 1,
    minWidth: 140,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.surfaceBorder,
    padding: SPACE.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
    minHeight: 128,
    position: 'relative',
  },
  cardSelected: { borderColor: COLORS.accent, backgroundColor: 'rgba(200,162,122,0.08)' },
  imageCard: { padding: 0, alignItems: 'stretch', justifyContent: 'flex-start', overflow: 'hidden' },
  imageWrap: { width: '100%', height: 118, position: 'relative', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  imageShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(30,24,18,0.12)' },
  imageLabelWrap: { width: '100%', alignItems: 'flex-start', paddingHorizontal: SPACE.md, paddingVertical: SPACE.md },
  helper: { color: COLORS.inkMuted, fontSize: 11, marginTop: 3 },
  swatchWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    marginBottom: SPACE.xs,
  },
  swatchHalf: { flex: 1, height: '100%' },
  icon: { fontSize: 30 },
  label: { color: COLORS.ink, textAlign: 'center' },
  labelSelected: { color: COLORS.primary, fontWeight: '700' },
  check: {
    position: 'absolute',
    top: SPACE.sm,
    right: SPACE.sm,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: COLORS.surface, fontSize: 12, fontWeight: '700' },
});
