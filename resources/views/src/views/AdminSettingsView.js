import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable, TextInput, Switch } from 'react-native';
import AdminLayout from '../components/Admin/AdminLayout';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../theme/theme';
import { getAdminToken, getSettings, putSetting, getFeatureFlags, putFeatureFlag } from '../services/adminApi';

export default function AdminSettingsView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [settings, setSettings] = useState({}); // { key: value }
  const [settingDrafts, setSettingDrafts] = useState({}); // { key: stringValue }
  const [savingSetting, setSavingSetting] = useState(null);

  const [newSettingKey, setNewSettingKey] = useState('');
  const [newSettingValue, setNewSettingValue] = useState('');

  const [flags, setFlags] = useState([]); // [{key, enabled, rollout_pct}]
  const [savingFlag, setSavingFlag] = useState(null);

  const [newFlagKey, setNewFlagKey] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [settingsData, flagsData] = await Promise.all([getSettings(), getFeatureFlags()]);
      setSettings(settingsData || {});
      const drafts = {};
      Object.entries(settingsData || {}).forEach(([k, v]) => {
        drafts[k] = typeof v === 'string' ? v : JSON.stringify(v);
      });
      setSettingDrafts(drafts);
      setFlags(Array.isArray(flagsData) ? flagsData : []);
    } catch (err) {
      setError('Could not load settings or feature flags.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAdminToken()) {
      navigation.replace('AdminLogin');
      return;
    }
    load();
  }, [load, navigation]);

  const saveSetting = async (key) => {
    setSavingSetting(key);
    try {
      let value = settingDrafts[key];
      try {
        value = JSON.parse(value);
      } catch {
        // keep as raw string if not valid JSON
      }
      await putSetting(key, value);
      setSettings((prev) => ({ ...prev, [key]: value }));
    } catch (err) {
      // leave draft as-is; a visible save state is enough feedback for now
    } finally {
      setSavingSetting(null);
    }
  };

  const addSetting = async () => {
    if (!newSettingKey.trim()) return;
    const key = newSettingKey.trim();
    let value = newSettingValue;
    try {
      value = JSON.parse(newSettingValue);
    } catch {
      // raw string
    }
    setSavingSetting(key);
    try {
      await putSetting(key, value);
      setSettings((prev) => ({ ...prev, [key]: value }));
      setSettingDrafts((prev) => ({ ...prev, [key]: typeof value === 'string' ? value : JSON.stringify(value) }));
      setNewSettingKey('');
      setNewSettingValue('');
    } catch (err) {
      // noop
    } finally {
      setSavingSetting(null);
    }
  };

  const saveFlag = async (flag) => {
    setSavingFlag(flag.key);
    try {
      const updated = await putFeatureFlag(flag.key, {
        enabled: flag.enabled,
        rollout_pct: flag.rollout_pct,
      });
      setFlags((prev) => prev.map((f) => (f.key === flag.key ? { ...f, ...(updated || {}) } : f)));
    } catch (err) {
      // noop
    } finally {
      setSavingFlag(null);
    }
  };

  const updateFlagLocal = (key, field, value) => {
    setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, [field]: value } : f)));
  };

  const addFlag = async () => {
    if (!newFlagKey.trim()) return;
    const key = newFlagKey.trim();
    setSavingFlag(key);
    try {
      const updated = await putFeatureFlag(key, { enabled: false, rollout_pct: 100 });
      setFlags((prev) => [...prev, updated || { key, enabled: false, rollout_pct: 100 }]);
      setNewFlagKey('');
    } catch (err) {
      // noop
    } finally {
      setSavingFlag(null);
    }
  };

  const settingKeys = Object.keys(settingDrafts);

  return (
    <AdminLayout navigation={navigation} activeRoute="AdminSettings">
      <Text style={styles.heading}>Settings & Feature Flags</Text>
      <Text style={styles.subheading}>Platform configuration and rollout controls.</Text>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!loading && error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && (
        <>
          <View style={[styles.sectionCard, SHADOW.card]}>
            <Text style={styles.sectionTitle}>Settings</Text>

            {settingKeys.length === 0 && <Text style={styles.emptyText}>No settings yet.</Text>}

            {settingKeys.map((key) => (
              <View key={key} style={styles.row}>
                <Text style={styles.rowKey} numberOfLines={1}>{key}</Text>
                <TextInput
                  style={styles.rowInput}
                  value={settingDrafts[key] ?? ''}
                  onChangeText={(v) => setSettingDrafts((prev) => ({ ...prev, [key]: v }))}
                />
                <Pressable
                  style={styles.saveBtn}
                  onPress={() => saveSetting(key)}
                  disabled={savingSetting === key}
                >
                  <Text style={styles.saveBtnText}>{savingSetting === key ? 'Saving…' : 'Save'}</Text>
                </Pressable>
              </View>
            ))}

            <View style={styles.addRow}>
              <TextInput
                style={styles.addInputKey}
                placeholder="new_setting_key"
                placeholderTextColor={COLORS.inkMuted}
                value={newSettingKey}
                onChangeText={setNewSettingKey}
              />
              <TextInput
                style={styles.addInputValue}
                placeholder="value"
                placeholderTextColor={COLORS.inkMuted}
                value={newSettingValue}
                onChangeText={setNewSettingValue}
              />
              <Pressable style={styles.addBtn} onPress={addSetting}>
                <Text style={styles.addBtnText}>+ Add setting</Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.sectionCard, SHADOW.card]}>
            <Text style={styles.sectionTitle}>Feature Flags</Text>

            {flags.length === 0 && <Text style={styles.emptyText}>No feature flags yet.</Text>}

            {flags.map((flag) => (
              <View key={flag.key} style={styles.row}>
                <Text style={styles.rowKey} numberOfLines={1}>{flag.key}</Text>
                <Switch
                  value={!!flag.enabled}
                  onValueChange={(v) => updateFlagLocal(flag.key, 'enabled', v)}
                  trackColor={{ true: COLORS.accent, false: COLORS.surfaceBorder }}
                />
                <TextInput
                  style={styles.rolloutInput}
                  keyboardType="numeric"
                  value={String(flag.rollout_pct ?? 100)}
                  onChangeText={(v) => updateFlagLocal(flag.key, 'rollout_pct', Number(v) || 0)}
                />
                <Text style={styles.rolloutSuffix}>%</Text>
                <Pressable
                  style={styles.saveBtn}
                  onPress={() => saveFlag(flag)}
                  disabled={savingFlag === flag.key}
                >
                  <Text style={styles.saveBtnText}>{savingFlag === flag.key ? 'Saving…' : 'Save'}</Text>
                </Pressable>
              </View>
            ))}

            <View style={styles.addRow}>
              <TextInput
                style={styles.addInputKey}
                placeholder="new_flag_key"
                placeholderTextColor={COLORS.inkMuted}
                value={newFlagKey}
                onChangeText={setNewFlagKey}
              />
              <Pressable style={styles.addBtn} onPress={addFlag}>
                <Text style={styles.addBtnText}>+ Add flag</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  heading: { ...TYPE.displaySm, color: COLORS.primary },
  subheading: { ...TYPE.small, color: COLORS.inkMuted, marginTop: SPACE.xs, marginBottom: SPACE.xl },
  loadingBox: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  errorText: { ...TYPE.body, color: COLORS.danger },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
    marginBottom: SPACE.xl,
  },
  sectionTitle: { ...TYPE.bodySemibold, color: COLORS.ink, marginBottom: SPACE.md },
  emptyText: { ...TYPE.small, color: COLORS.inkMuted, marginBottom: SPACE.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingVertical: SPACE.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  rowKey: { ...TYPE.small, color: COLORS.ink, fontWeight: '600', width: 200 },
  rowInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 6,
    ...TYPE.small,
    color: COLORS.ink,
  },
  rolloutInput: {
    width: 56,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 6,
    ...TYPE.small,
    color: COLORS.ink,
    textAlign: 'right',
  },
  rolloutSuffix: { ...TYPE.small, color: COLORS.inkMuted },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.input,
  },
  saveBtnText: { ...TYPE.caption, color: COLORS.dark.text, fontWeight: '700' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.md },
  addInputKey: {
    width: 200,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 6,
    ...TYPE.small,
    color: COLORS.ink,
  },
  addInputValue: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 6,
    ...TYPE.small,
    color: COLORS.ink,
  },
  addBtn: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.accentDark,
  },
  addBtnText: { ...TYPE.caption, color: COLORS.accentDark, fontWeight: '700' },
});
