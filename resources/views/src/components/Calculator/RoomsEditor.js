import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';
import Field from './Field';

let nextId = 1;
const blankRoom = () => ({ _id: `r${nextId++}`, name: '', length: '', breadth: '', height: '', doors: '', windows: '' });

/** Repeatable room-row grid — Tool 01, Rooms & Areas. */
export default function RoomsEditor({ initialRooms, onSave, saving }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (Array.isArray(initialRooms) && initialRooms.length > 0) {
      setRows(
        initialRooms.map((r) => ({
          _id: `r${nextId++}`,
          name: r.name ?? '',
          length: r.length ?? '',
          breadth: r.breadth ?? '',
          height: r.height ?? '',
          doors: r.doors ?? '',
          windows: r.windows ?? '',
        }))
      );
    } else {
      setRows([blankRoom()]);
    }
  }, [initialRooms]);

  const updateRow = (id, key, value) => {
    setRows((prev) => prev.map((r) => (r._id === id ? { ...r, [key]: value } : r)));
  };

  const addRow = () => setRows((prev) => [...prev, blankRoom()]);
  const removeRow = (id) => setRows((prev) => (prev.length > 1 ? prev.filter((r) => r._id !== id) : prev));

  const handleSave = () => {
    const payload = rows
      .filter((r) => r.name || r.length || r.breadth)
      .map((r) => ({
        name: r.name || 'Room',
        length: Number(r.length) || 0,
        breadth: Number(r.breadth) || 0,
        height: Number(r.height) || 0,
        doors: Number(r.doors) || 0,
        windows: Number(r.windows) || 0,
      }));
    onSave(payload);
  };

  return (
    <View>
      {rows.map((row, idx) => (
        <View key={row._id} style={styles.roomCard}>
          <View style={styles.roomHeader}>
            <Text style={[SITE_TYPE.small, styles.roomIndex]}>Room {idx + 1}</Text>
            <Pressable onPress={() => removeRow(row._id)} disabled={rows.length <= 1} style={styles.removeBtn}>
              <Text style={[styles.removeBtnText, rows.length <= 1 && styles.removeBtnTextDisabled]}>Remove</Text>
            </Pressable>
          </View>
          <View style={styles.grid}>
            <Field label="Name" placeholder="e.g. Master Bedroom" value={row.name} onChangeText={(v) => updateRow(row._id, 'name', v)} />
            <Field label="Length" unit="ft" type="number" value={row.length} onChangeText={(v) => updateRow(row._id, 'length', v)} />
            <Field label="Breadth" unit="ft" type="number" value={row.breadth} onChangeText={(v) => updateRow(row._id, 'breadth', v)} />
            <Field label="Height" unit="ft" type="number" value={row.height} onChangeText={(v) => updateRow(row._id, 'height', v)} />
            <Field label="Doors" unit="count" type="number" value={row.doors} onChangeText={(v) => updateRow(row._id, 'doors', v)} />
            <Field label="Windows" unit="count" type="number" value={row.windows} onChangeText={(v) => updateRow(row._id, 'windows', v)} />
          </View>
        </View>
      ))}

      <Pressable onPress={addRow} style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]}>
        <Text style={styles.addBtnText}>+ Add Room</Text>
      </Pressable>

      <Pressable onPress={handleSave} disabled={saving} style={({ pressed }) => [styles.saveBtn, pressed && styles.saveBtnPressed, saving && styles.saveBtnDisabled]}>
        {saving ? <ActivityIndicator color={SITE_COLORS.white} size="small" /> : <Text style={styles.saveBtnText}>Save & Recalculate</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  roomCard: {
    backgroundColor: SITE_COLORS.sand + '40',
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    padding: SPACE.lg,
    marginBottom: SPACE.md,
  },
  roomHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.sm },
  roomIndex: { color: SITE_COLORS.ink, fontWeight: '700' },
  removeBtn: { paddingHorizontal: SPACE.sm, paddingVertical: 4 },
  removeBtnText: { ...SITE_TYPE.caption, color: SITE_COLORS.danger, fontWeight: '700' },
  removeBtnTextDisabled: { color: SITE_COLORS.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  addBtn: {
    borderWidth: 1,
    borderColor: SITE_COLORS.brown,
    paddingVertical: SPACE.sm + 2,
    alignItems: 'center',
    marginBottom: SPACE.lg,
    transitionDuration: '200ms',
  },
  addBtnPressed: { opacity: 0.8 },
  addBtnText: { ...SITE_TYPE.bodyMedium, color: SITE_COLORS.brown, fontSize: 13, fontWeight: '700' },
  saveBtn: {
    backgroundColor: SITE_COLORS.ink,
    paddingVertical: SPACE.md,
    alignItems: 'center',
    minHeight: 46,
    justifyContent: 'center',
    transitionDuration: '200ms',
  },
  saveBtnPressed: { opacity: 0.85 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },
});
