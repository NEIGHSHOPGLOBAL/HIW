import React from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';
import { TOOLS } from './toolDefs';

const SCROLLBAR_ID = 'hiw-tool-tabs-scroll';

// Styled thin scrollbar so the 15-tool row visibly hints it scrolls — plain
// showsHorizontalScrollIndicator alone renders the OS's default bar, which
// most browsers hide until actively scrolling.
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('hiw-tool-tabs-scroll-style')) {
  const style = document.createElement('style');
  style.id = 'hiw-tool-tabs-scroll-style';
  style.textContent = `
    #${SCROLLBAR_ID} { scrollbar-width: thin; scrollbar-color: #B69A7A #E7DED1; }
    #${SCROLLBAR_ID}::-webkit-scrollbar { height: 6px; }
    #${SCROLLBAR_ID}::-webkit-scrollbar-track { background: #E7DED1; }
    #${SCROLLBAR_ID}::-webkit-scrollbar-thumb { background: #B69A7A; }
    #${SCROLLBAR_ID}::-webkit-scrollbar-thumb:hover { background: #665747; }
  `;
  document.head.appendChild(style);
}

/** Horizontal scroll of all 15 tools — switches tool without leaving the project. */
export default function ToolTabs({ active, onSelect }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator nativeID={SCROLLBAR_ID} contentContainerStyle={styles.row} style={styles.scroll}>
      {TOOLS.map((t) => {
        const isActive = t.key === active;
        return (
          <Pressable
            key={t.key}
            onPress={() => onSelect(t.key)}
            style={({ pressed }) => [styles.tab, isActive && styles.tabActive, pressed && styles.tabPressed]}
          >
            <Text style={[SITE_TYPE.caption, styles.num, isActive && styles.numActive]}>{t.num}</Text>
            <Text style={[SITE_TYPE.small, styles.label, isActive && styles.labelActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 4 },
  row: { flexDirection: 'row', gap: SPACE.sm, paddingTop: SPACE.sm, paddingBottom: SPACE.xs },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SITE_COLORS.white,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    transitionDuration: '200ms',
  },
  tabActive: { backgroundColor: SITE_COLORS.ink, borderColor: SITE_COLORS.ink },
  tabPressed: { opacity: 0.85 },
  num: { color: SITE_COLORS.brown, fontWeight: '700' },
  numActive: { color: SITE_COLORS.taupe },
  label: { color: SITE_COLORS.ink, fontWeight: '500' },
  labelActive: { color: SITE_COLORS.white },
});
