import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { SPACE } from '../../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../../theme/siteTheme';

/** Soft sand-tinted editable input used across every calculator input form. */
export default function Field({ label, unit, value, onChangeText, placeholder, type = 'text', multiline = false }) {
  const [focused, setFocused] = useState(false);
  const keyboardType = type === 'number' ? 'numeric' : 'default';

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={[SITE_TYPE.small, styles.label]}>{label}</Text>
        {unit ? <Text style={[SITE_TYPE.caption, styles.unit]}>{unit}</Text> : null}
      </View>
      <TextInput
        value={value === null || value === undefined ? '' : String(value)}
        onChangeText={onChangeText}
        placeholder={placeholder || ''}
        placeholderTextColor={SITE_COLORS.muted}
        keyboardType={keyboardType}
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.inputFocused, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: SPACE.md, flexGrow: 1, minWidth: 160 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: SPACE.xs },
  label: { color: SITE_COLORS.muted, fontWeight: '700', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 },
  unit: { color: SITE_COLORS.brown },
  input: {
    backgroundColor: SITE_COLORS.ivory,
    borderWidth: 1,
    borderColor: SITE_COLORS.line,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    fontFamily: SITE_TYPE.body.fontFamily,
    fontSize: 14,
    color: SITE_COLORS.ink,
    fontVariant: ['tabular-nums'],
    transitionDuration: '200ms',
  },
  inputFocused: { borderColor: SITE_COLORS.brown, backgroundColor: SITE_COLORS.white },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top' },
});
