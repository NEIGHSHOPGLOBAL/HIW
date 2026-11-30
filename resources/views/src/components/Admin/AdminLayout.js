/**
 * AdminLayout — shared Super Admin shell: collapsible left sidebar + top bar.
 * Per the design system's Admin layout spec: collapsible sidebar, top bar with a
 * (visual-only) search affordance, dense content area.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS } from '../../theme/theme';
import { clearAdminSession, getAdminInfo } from '../../services/adminApi';

const NAV_ITEMS = [
  { key: 'AdminDashboard', label: 'Dashboard', icon: 'D' },
  { key: 'AdminDesignJobs', label: 'AI Jobs', icon: 'J' },
  { key: 'AdminAiUsage', label: 'Gemini Usage', icon: 'G' },
  { key: 'AdminRateCards', label: 'Rate Cards', icon: 'R' },
  { key: 'AdminSettings', label: 'Settings', icon: 'S' },
];

export default function AdminLayout({ navigation, activeRoute, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const admin = getAdminInfo();

  const go = (key) => {
    if (navigation?.navigate) navigation.navigate(key);
  };

  const logout = () => {
    clearAdminSession();
    if (navigation?.replace) navigation.replace('AdminLogin');
    else if (navigation?.navigate) navigation.navigate('AdminLogin');
  };

  return (
    <View style={styles.root}>
      <View style={[styles.sidebar, collapsed && styles.sidebarCollapsed]}>
        <Pressable style={styles.collapseToggle} onPress={() => setCollapsed((c) => !c)}>
          <Text style={styles.collapseToggleText}>{collapsed ? '»' : '«'}</Text>
        </Pressable>

        {!collapsed && (
          <Text style={styles.sidebarBrand} numberOfLines={1}>
            Super Admin
          </Text>
        )}

        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const active = activeRoute === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => go(item.key)}
                style={[styles.navItem, active && styles.navItemActive]}
              >
                <View style={[styles.navIcon, active && styles.navIconActive]}>
                  <Text style={[styles.navIconText, active && styles.navIconTextActive]}>{item.icon}</Text>
                </View>
                {!collapsed && (
                  <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.topbar}>
          <Text style={styles.brandText} numberOfLines={1}>
            Home Interiors World — Admin
          </Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              placeholder="Search (coming soon)"
              placeholderTextColor={COLORS.inkMuted}
              style={styles.searchInput}
              editable={false}
            />
          </View>

          <View style={styles.topbarRight}>
            {admin?.name ? <Text style={styles.adminName} numberOfLines={1}>{admin.name}</Text> : null}
            <Pressable style={styles.logoutBtn} onPress={logout}>
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    minHeight: '100vh',
    backgroundColor: COLORS.background,
  },
  sidebar: {
    width: 220,
    backgroundColor: COLORS.primary,
    paddingTop: SPACE.lg,
    paddingHorizontal: SPACE.md,
  },
  sidebarCollapsed: {
    width: 64,
    paddingHorizontal: SPACE.sm,
  },
  collapseToggle: {
    alignSelf: 'flex-end',
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
    marginBottom: SPACE.md,
  },
  collapseToggleText: { color: COLORS.dark.text, fontSize: 16 },
  sidebarBrand: {
    ...TYPE.bodySemibold,
    color: COLORS.dark.text,
    marginBottom: SPACE.xl,
    paddingHorizontal: SPACE.sm,
    opacity: 0.85,
  },
  navList: { gap: SPACE.xs },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.sm,
    borderRadius: RADIUS.input,
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  navIcon: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.input,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconActive: { backgroundColor: COLORS.accent },
  navIconText: { color: COLORS.dark.text, fontWeight: '600', fontSize: 13 },
  navIconTextActive: { color: COLORS.primaryDark },
  navLabel: { ...TYPE.small, color: 'rgba(242,237,228,0.75)' },
  navLabelActive: { color: COLORS.dark.text, fontWeight: '600' },
  main: { flex: 1, minWidth: 0 },
  topbar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.lg,
    paddingHorizontal: SPACE.xl,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  brandText: { ...TYPE.bodySemibold, color: COLORS.primary, flexShrink: 0 },
  searchBox: {
    flex: 1,
    maxWidth: 360,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: SPACE.md,
    height: 36,
  },
  searchIcon: { color: COLORS.inkMuted },
  searchInput: { flex: 1, ...TYPE.small, color: COLORS.ink, outlineStyle: 'none' },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginLeft: 'auto' },
  adminName: { ...TYPE.small, color: COLORS.inkMuted, maxWidth: 160 },
  logoutBtn: {
    paddingVertical: SPACE.xs,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  logoutText: { ...TYPE.small, color: COLORS.danger, fontWeight: '600' },
  content: { flex: 1, padding: SPACE.xl },
});
