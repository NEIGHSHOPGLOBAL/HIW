import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable, ScrollView, TextInput } from 'react-native';
import AdminLayout from '../components/Admin/AdminLayout';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../theme/theme';
import { getAdminToken, getRateCards, getRateCard, putRateCard, publishRateCard } from '../services/adminApi';

function StatusBadge({ status }) {
  const color = status === 'published' ? COLORS.success : COLORS.warning;
  return (
    <View style={[styles.badge, { backgroundColor: `${color}1A`, borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{status}</Text>
    </View>
  );
}

export default function AdminRateCardsView({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cards, setCards] = useState([]);

  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const loadCards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getRateCards();
      setCards(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Could not load rate cards. The rate-cards API may not be deployed yet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAdminToken()) {
      navigation.replace('AdminLogin');
      return;
    }
    loadCards();
  }, [loadCards, navigation]);

  const openCard = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    setDetailError('');
    setSaveMsg('');
    try {
      const data = await getRateCard(id);
      setDetail(data);
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setDetailError('Could not load rate card detail.');
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const save = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSaveMsg('');
    try {
      const updated = await putRateCard(selectedId, { items });
      setSaveMsg('Saved.');
      if (updated) setDetail(updated);
    } catch (err) {
      setSaveMsg('Could not save — check the rate-cards API.');
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    if (!selectedId) return;
    setPublishing(true);
    setSaveMsg('');
    try {
      const updated = await publishRateCard(selectedId);
      setSaveMsg('Published.');
      if (updated) setDetail(updated);
      await loadCards();
    } catch (err) {
      setSaveMsg('Could not publish — check the rate-cards API.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <AdminLayout navigation={navigation} activeRoute="AdminRateCards">
      <Text style={styles.heading}>Rate Cards</Text>
      <Text style={styles.subheading}>Manage city rate cards used by the Smart Calculator.</Text>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}

      {!loading && error && <Text style={styles.errorText}>{error}</Text>}

      {!loading && !error && (
        <View style={styles.layoutRow}>
          <View style={[styles.listCard, SHADOW.card]}>
            {cards.length === 0 && <Text style={styles.emptyText}>No rate cards found.</Text>}
            {cards.map((c) => (
              <Pressable
                key={c.id}
                style={[styles.listRow, selectedId === c.id && styles.listRowActive]}
                onPress={() => openCard(c.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.listCity}>{c.city}</Text>
                  <Text style={styles.listName}>{c.name} · v{c.version}</Text>
                </View>
                <StatusBadge status={c.status} />
              </Pressable>
            ))}
          </View>

          <View style={[styles.detailCard, SHADOW.card]}>
            {!selectedId && <Text style={styles.emptyText}>Select a rate card to view and edit its items.</Text>}

            {selectedId && detailLoading && (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            )}

            {selectedId && !detailLoading && detailError && <Text style={styles.errorText}>{detailError}</Text>}

            {selectedId && !detailLoading && !detailError && detail && (
              <>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailTitle}>{detail.city} — {detail.name}</Text>
                  <StatusBadge status={detail.status} />
                </View>

                <ScrollView style={styles.itemsScroll}>
                  <View style={styles.itemsHeaderRow}>
                    <Text style={[styles.th, styles.colItemLabel]}>Label</Text>
                    <Text style={[styles.th, styles.colItemUnit]}>Unit</Text>
                    <Text style={[styles.th, styles.colItemValue]}>Value</Text>
                    <Text style={[styles.th, styles.colItemValue]}>Market Min</Text>
                    <Text style={[styles.th, styles.colItemValue]}>Market Max</Text>
                  </View>
                  {items.map((item, idx) => (
                    <View key={item.id ?? idx} style={styles.itemRow}>
                      <Text style={[styles.td, styles.colItemLabel]}>{item.label}</Text>
                      <Text style={[styles.td, styles.colItemUnit]}>{item.unit}</Text>
                      <TextInput
                        style={[styles.itemInput, styles.colItemValue]}
                        keyboardType="numeric"
                        value={String(item.value ?? '')}
                        onChangeText={(v) => updateItem(idx, 'value', Number(v) || 0)}
                      />
                      <TextInput
                        style={[styles.itemInput, styles.colItemValue]}
                        keyboardType="numeric"
                        value={String(item.market_min ?? '')}
                        onChangeText={(v) => updateItem(idx, 'market_min', Number(v) || 0)}
                      />
                      <TextInput
                        style={[styles.itemInput, styles.colItemValue]}
                        keyboardType="numeric"
                        value={String(item.market_max ?? '')}
                        onChangeText={(v) => updateItem(idx, 'market_max', Number(v) || 0)}
                      />
                    </View>
                  ))}
                  {items.length === 0 && <Text style={styles.emptyText}>No items on this rate card.</Text>}
                </ScrollView>

                {saveMsg ? <Text style={styles.saveMsg}>{saveMsg}</Text> : null}

                <View style={styles.actionsRow}>
                  <Pressable style={styles.saveBtn} onPress={save} disabled={saving}>
                    <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save'}</Text>
                  </Pressable>
                  {detail.status === 'draft' && (
                    <Pressable style={styles.publishBtn} onPress={publish} disabled={publishing}>
                      <Text style={styles.publishBtnText}>{publishing ? 'Publishing…' : 'Publish'}</Text>
                    </Pressable>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      )}
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  heading: { ...TYPE.displaySm, color: COLORS.primary },
  subheading: { ...TYPE.small, color: COLORS.inkMuted, marginTop: SPACE.xs, marginBottom: SPACE.xl },
  loadingBox: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  errorText: { ...TYPE.body, color: COLORS.danger },
  layoutRow: { flexDirection: 'row', gap: SPACE.lg, flex: 1 },
  listCard: {
    width: 260,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.sm,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACE.md,
    borderRadius: RADIUS.input,
    marginBottom: SPACE.xs,
  },
  listRowActive: { backgroundColor: COLORS.background },
  listCity: { ...TYPE.bodySemibold, color: COLORS.ink },
  listName: { ...TYPE.caption, color: COLORS.inkMuted },
  detailCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
  },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.lg },
  detailTitle: { ...TYPE.bodySemibold, color: COLORS.ink },
  itemsScroll: { maxHeight: 420 },
  itemsHeaderRow: {
    flexDirection: 'row',
    paddingBottom: SPACE.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACE.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
    gap: SPACE.xs,
  },
  th: { ...TYPE.caption, color: COLORS.inkMuted, fontWeight: '700', textTransform: 'uppercase' },
  td: { ...TYPE.small, color: COLORS.ink },
  colItemLabel: { flex: 1 },
  colItemUnit: { width: 60 },
  colItemValue: { width: 90 },
  itemInput: {
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 4,
    ...TYPE.small,
    color: COLORS.ink,
  },
  saveMsg: { ...TYPE.small, color: COLORS.success, marginTop: SPACE.sm },
  actionsRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.lg },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.input,
  },
  saveBtnText: { ...TYPE.small, color: COLORS.dark.text, fontWeight: '600' },
  publishBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.input,
  },
  publishBtnText: { ...TYPE.small, color: COLORS.primaryDark, fontWeight: '600' },
  badge: { paddingHorizontal: SPACE.sm, paddingVertical: 2, borderRadius: RADIUS.chip, borderWidth: 1 },
  badgeText: { ...TYPE.caption, fontWeight: '700', textTransform: 'uppercase' },
  emptyText: { ...TYPE.small, color: COLORS.inkMuted, padding: SPACE.md },
});
