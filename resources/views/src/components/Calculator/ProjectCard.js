import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';

const STATUS_COLORS = {
  draft: SITE_COLORS.muted,
  active: SITE_COLORS.success,
  in_progress: SITE_COLORS.warning,
  completed: SITE_COLORS.success,
  archived: SITE_COLORS.muted,
};

export default function ProjectCard({ project, onPress }) {
  const [hover, setHover] = useState(false);
  const status = (project.status || 'draft').toLowerCase();
  const statusColor = STATUS_COLORS[status] || SITE_COLORS.brown;

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={[styles.card, hover && styles.cardHover]}
    >
      <View style={styles.topRow}>
        <Text style={[SITE_TYPE.bodySemibold, styles.name]} numberOfLines={1}>{project.name || 'Untitled Project'}</Text>
        <View style={[styles.badge, { borderColor: statusColor }]}>
          <Text style={[SITE_TYPE.caption, { color: statusColor, fontWeight: '700' }]}>{(project.status || 'draft').replace(/_/g, ' ')}</Text>
        </View>
      </View>
      {project.client_name ? <Text style={[SITE_TYPE.small, styles.meta]} numberOfLines={1}>Client: {project.client_name}</Text> : null}
      {project.city ? <Text style={[SITE_TYPE.small, styles.meta]} numberOfLines={1}>{project.city}</Text> : null}
      <View style={styles.divider} />
      <View style={styles.statsRow}>
        <View>
          <Text style={[SITE_TYPE.caption, styles.statLabel]}>Carpet Area</Text>
          <Text style={[SITE_TYPE.bodySemibold, styles.statValue]}>
            {project.carpet_area ? `${Number(project.carpet_area).toLocaleString('en-IN')} sqft` : '—'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: 300,
    flexGrow: 1,
    minWidth: 260,
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    padding: SPACE.lg,
    transitionDuration: '200ms',
  },
  cardHover: { borderColor: SITE_COLORS.brown },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACE.sm, marginBottom: SPACE.xs },
  name: { color: SITE_COLORS.ink, flexShrink: 1 },
  badge: { borderWidth: 1, paddingHorizontal: SPACE.sm, paddingVertical: 2 },
  meta: { color: SITE_COLORS.muted, marginTop: 2 },
  divider: { height: 1, backgroundColor: SITE_COLORS.line, marginVertical: SPACE.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statLabel: { color: SITE_COLORS.muted, marginBottom: 2 },
  statValue: { color: SITE_COLORS.ink },
});
