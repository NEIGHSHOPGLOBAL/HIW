import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { updateProfile } from '../services/authApi';

const USER_TYPES = [
  { id: 'homeowner', label: 'Homeowner' },
  { id: 'interior_designer', label: 'Interior Designer' },
  { id: 'architect', label: 'Architect' },
  { id: 'contractor', label: 'Contractor' },
  { id: 'other', label: 'Other' },
];

/**
 * Basic profile setup for a brand-new account (user.md §4.3). All fields are
 * skippable — can be completed later from Profile.
 */
export default function AuthProfileSetupView({ navigation, route }) {
  const returnTo = route?.params?.returnTo || null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [userType, setUserType] = useState('homeowner');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const proceed = () => {
    if (returnTo) navigation?.navigate?.(returnTo.screen, returnTo.params);
    else navigation?.navigate?.('AIDesignStudio');
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateProfile({ name: name.trim() || undefined, email: email.trim() || undefined, city: city.trim() || undefined, userType });
      proceed();
    } catch (err) {
      setError('Could not save your profile. You can finish this later from Profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Almost there</Text>
          <Text style={styles.title}>Tell us a little about you</Text>
          <Text style={styles.subtitle}>Optional — you can skip this and finish later from your Profile.</Text>

          <Text style={styles.label}>Full name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={SITE_COLORS.muted} />

          <Text style={styles.label}>Email <Text style={styles.optional}>· Optional</Text></Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={SITE_COLORS.muted} autoCapitalize="none" keyboardType="email-address" />

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="e.g. Mumbai" placeholderTextColor={SITE_COLORS.muted} />

          <Text style={styles.label}>I am a…</Text>
          <View style={styles.chipRow}>
            {USER_TYPES.map((t) => (
              <Pressable key={t.id} onPress={() => setUserType(t.id)} style={[styles.chip, userType === t.id && styles.chipSelected]}>
                <Text style={[styles.chipText, userType === t.id && styles.chipTextSelected]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, saving && styles.disabled]} disabled={saving} onPress={save}>
            <Text style={styles.primaryBtnText}>{saving ? 'Saving…' : 'Save & Continue'}</Text>
          </Pressable>

          <Pressable onPress={proceed} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip for now</Text>
          </Pressable>
        </View>
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory },
  rootContent: { flexGrow: 1 },
  body: { flex: 1, maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.xl, paddingVertical: 80 },
  card: { width: '100%', maxWidth: 480, backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xxl },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 30, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted, lineHeight: 20, marginBottom: SPACE.lg },
  label: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink, marginBottom: SPACE.sm, marginTop: SPACE.sm },
  optional: { fontWeight: '400', color: SITE_COLORS.muted },
  input: { borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.ivory, paddingVertical: 13, paddingHorizontal: 14, fontSize: 14, color: SITE_COLORS.ink, marginBottom: SPACE.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginBottom: SPACE.md },
  chip: { paddingVertical: 9, paddingHorizontal: 13, borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.white },
  chipSelected: { backgroundColor: SITE_COLORS.ink, borderColor: SITE_COLORS.ink },
  chipText: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.ink },
  chipTextSelected: { color: SITE_COLORS.white },
  error: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginBottom: SPACE.md },
  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 14, alignItems: 'center', marginTop: SPACE.md },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.85 },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: SITE_COLORS.white },
  skipBtn: { alignItems: 'center', marginTop: SPACE.lg },
  skipText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.brown },
});
