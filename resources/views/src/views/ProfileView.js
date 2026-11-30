import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { fetchMe, updateProfile, logout } from '../services/authApi';
import { fetchBalance } from '../services/creditsApi';

const USER_TYPES = [
  { id: 'homeowner', label: 'Homeowner' },
  { id: 'interior_designer', label: 'Interior Designer' },
  { id: 'architect', label: 'Architect' },
  { id: 'contractor', label: 'Contractor' },
  { id: 'other', label: 'Other' },
];

export default function ProfileView({ navigation }) {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [userType, setUserType] = useState('homeowner');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([fetchMe(), fetchBalance()])
      .then(([me, bal]) => {
        setUser(me);
        setBalance(bal);
        setName(me.name || '');
        setEmail(me.email || '');
        setCity(me.city || '');
        setUserType(me.userType || 'homeowner');
      })
      .catch(() => setError('Could not load your profile.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const updated = await updateProfile({ name, email, city, userType });
      setUser(updated);
      setSaved(true);
    } catch (err) {
      setError('Could not save your changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigation?.navigate?.('Home');
  };

  if (loading) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator size="small" color={SITE_COLORS.brown} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <Text style={styles.eyebrow}>Account</Text>
        <Text style={styles.title}>Your Profile</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Credit balance</Text>
            <Text style={styles.statValue}>{balance}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Member since</Text>
            <Text style={styles.statValue}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</Text>
          </View>
        </View>

        <View style={styles.linksRow}>
          <Pressable style={styles.linkChip} onPress={() => navigation?.navigate?.('CreditsPackages')}>
            <Text style={styles.linkChipText}>Buy Credits</Text>
          </Pressable>
          <Pressable style={styles.linkChip} onPress={() => navigation?.navigate?.('MyDesigns')}>
            <Text style={styles.linkChipText}>My Designs</Text>
          </Pressable>
          <Pressable style={styles.linkChip} onPress={() => navigation?.navigate?.('MyEnquiries')}>
            <Text style={styles.linkChipText}>Professional Connections</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Mobile number</Text>
          <Text style={styles.readonlyValue}>{user?.phone}</Text>
          <Text style={styles.caption}>Changing your number requires a new OTP verification — not available yet in this demo.</Text>

          <Text style={styles.label}>Full name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={SITE_COLORS.muted} />

          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholderTextColor={SITE_COLORS.muted} />

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholderTextColor={SITE_COLORS.muted} />

          <Text style={styles.label}>I am a…</Text>
          <View style={styles.chipRow}>
            {USER_TYPES.map((t) => (
              <Pressable key={t.id} onPress={() => setUserType(t.id)} style={[styles.chip, userType === t.id && styles.chipSelected]}>
                <Text style={[styles.chipText, userType === t.id && styles.chipTextSelected]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>

          {!!error && <Text style={styles.errorText}>{error}</Text>}
          {saved && !error ? <Text style={styles.savedText}>Saved.</Text> : null}

          <Pressable style={[styles.primaryBtn, saving && styles.disabled]} disabled={saving} onPress={save}>
            <Text style={styles.primaryBtnText}>{saving ? 'Saving…' : 'Save Changes'}</Text>
          </Pressable>

          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log out</Text>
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
  loadingRoot: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: SITE_COLORS.ivory },
  body: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 100, minHeight: 400 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 36, color: SITE_COLORS.ink, marginBottom: SPACE.xl },
  statsRow: { flexDirection: 'row', gap: SPACE.lg, marginBottom: SPACE.lg },
  statCard: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.lg, flex: 1 },
  statLabel: { fontFamily: SITE_FONTS.body, fontSize: 10, color: SITE_COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACE.xs },
  statValue: { fontFamily: SITE_FONTS.display, fontSize: 24, color: SITE_COLORS.ink },
  linksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginBottom: SPACE.xl },
  linkChip: { borderWidth: 1, borderColor: SITE_COLORS.brown, paddingVertical: 9, paddingHorizontal: 14 },
  linkChipText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.brown },
  card: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xl, maxWidth: 520 },
  label: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink, marginBottom: SPACE.sm, marginTop: SPACE.md },
  readonlyValue: { fontFamily: SITE_FONTS.body, fontSize: 14, color: SITE_COLORS.ink, marginBottom: SPACE.xs },
  caption: { fontFamily: SITE_FONTS.body, fontSize: 10.5, color: SITE_COLORS.muted, marginBottom: SPACE.sm },
  input: { borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.ivory, paddingVertical: 12, paddingHorizontal: 14, fontSize: 13, color: SITE_COLORS.ink },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  chip: { paddingVertical: 9, paddingHorizontal: 13, borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.white },
  chipSelected: { backgroundColor: SITE_COLORS.ink, borderColor: SITE_COLORS.ink },
  chipText: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.ink },
  chipTextSelected: { color: SITE_COLORS.white },
  errorText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginTop: SPACE.md },
  savedText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.success, marginTop: SPACE.md },
  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 13, alignItems: 'center', marginTop: SPACE.xl },
  disabled: { opacity: 0.6 },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },
  logoutBtn: { alignItems: 'center', marginTop: SPACE.lg },
  logoutText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.danger },
});
