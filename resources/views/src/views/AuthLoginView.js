import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { requestOtp } from '../services/authApi';

/**
 * Mobile OTP login entry (user.md §3.3, §4.1). Reached either directly or
 * from the AI Design Studio's auth gate, which passes `returnTo` so the
 * draft resumes exactly where the guest left off.
 */
export default function AuthLoginView({ navigation, route }) {
  const returnTo = route?.params?.returnTo || null;
  const gateMessage = route?.params?.gateMessage;

  const [phone, setPhone] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const trimmed = phone.trim();
    if (!/^\+?[0-9]{10,15}$/.test(trimmed)) {
      setError('Enter a valid mobile number.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await requestOtp(trimmed);
      navigation?.navigate?.('AuthOtp', { phone: trimmed, returnTo });
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not send the OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Welcome back</Text>
          <Text style={styles.title}>Log in to continue</Text>
          <Text style={styles.subtitle}>
            {gateMessage || 'Your room is ready. Log in to generate and save your four concepts.'}
          </Text>

          <Text style={styles.label}>Mobile number</Text>
          <TextInput
            style={styles.input}
            placeholder="98765 43210"
            placeholderTextColor={SITE_COLORS.muted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, loading && styles.disabled]} disabled={loading} onPress={submit}>
            <Text style={styles.primaryBtnText}>{loading ? 'Sending OTP…' : 'Send OTP'}</Text>
          </Pressable>

          <Text style={styles.footnote}>We'll text a one-time code to verify it's you. No password needed.</Text>
        </View>
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory },
  rootContent: { flexGrow: 1 },
  body: { flex: 1, maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.xl, paddingVertical: 100 },
  card: { width: '100%', maxWidth: 420, backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xxl },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 32, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted, lineHeight: 20, marginBottom: SPACE.xl },
  label: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  input: { borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.ivory, paddingVertical: 13, paddingHorizontal: 14, fontSize: 14, color: SITE_COLORS.ink, marginBottom: SPACE.md },
  error: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginBottom: SPACE.md },
  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 14, alignItems: 'center', marginTop: SPACE.xs },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.85 },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: SITE_COLORS.white },
  footnote: { fontFamily: SITE_FONTS.body, fontSize: 10, color: SITE_COLORS.muted, textAlign: 'center', marginTop: SPACE.lg, lineHeight: 16 },
});
