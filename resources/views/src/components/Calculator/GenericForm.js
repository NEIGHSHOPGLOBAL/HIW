import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';
import Field from './Field';
import ChipSelect from './ChipSelect';
import { humanize } from './resultUtils';

/**
 * Renders one input per configured field for the active tool, pre-filled
 * from any previously-saved `initialInputs`. Any extra keys already
 * present in `initialInputs` that aren't in `fields` (e.g. the backend
 * saved something this form doesn't know about yet) are rendered too,
 * as plain text inputs, so nothing a designer already entered is hidden.
 */
export default function GenericForm({ fields, initialInputs, onSave, saving, saveLabel = 'Save & Recalculate' }) {
  const [form, setForm] = useState({});

  useEffect(() => {
    const next = {};
    fields.forEach((f) => {
      const existing = initialInputs?.[f.key];
      next[f.key] = existing !== undefined && existing !== null ? existing : f.default !== undefined ? f.default : '';
    });
    if (initialInputs) {
      Object.keys(initialInputs).forEach((k) => {
        if (!(k in next)) next[k] = initialInputs[k];
      });
    }
    setForm(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(fields.map((f) => f.key)), initialInputs]);

  const configuredKeys = new Set(fields.map((f) => f.key));
  const extraKeys = Object.keys(form).filter((k) => !configuredKeys.has(k));

  const setValue = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    const payload = {};
    fields.forEach((f) => {
      const raw = form[f.key];
      payload[f.key] = f.type === 'number' ? (raw === '' ? null : Number(raw)) : raw;
    });
    extraKeys.forEach((k) => {
      payload[k] = form[k];
    });
    onSave(payload);
  };

  return (
    <View>
      <View style={styles.grid}>
        {fields.map((f) =>
          f.type === 'select' ? (
            <ChipSelect key={f.key} label={f.label} options={f.options} value={form[f.key]} onChange={(v) => setValue(f.key, v)} />
          ) : (
            <Field
              key={f.key}
              label={f.label}
              unit={f.unit}
              type={f.type}
              placeholder={f.placeholder}
              value={form[f.key]}
              onChangeText={(v) => setValue(f.key, v)}
            />
          )
        )}
        {extraKeys.map((k) => (
          <Field key={k} label={humanize(k)} value={form[k]} onChangeText={(v) => setValue(k, v)} />
        ))}
      </View>

      <Pressable onPress={handleSave} disabled={saving} style={({ pressed }) => [styles.saveBtn, pressed && styles.saveBtnPressed, saving && styles.saveBtnDisabled]}>
        {saving ? <ActivityIndicator color={SITE_COLORS.white} size="small" /> : <Text style={styles.saveBtnText}>{saveLabel}</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  saveBtn: {
    marginTop: SPACE.lg,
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
