import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { requestOtp, verifyOtp } from '../services/authApi';

/**
 * Dummy OTP verification (user.md §4.1). The dev-mode banner is intentional
 * and must be removed along with the dummy OTP before any real launch —
 * see user.md §15.
 */
export default function AuthOtpView({ navigation, route }) {
  const phone = route?.params?.phone;
  const returnTo = route?.params?.returnTo || null;

  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const submit = async () => {
    if (!code.trim()) {
      setError('Enter the OTP you received.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { isNewUser } = await verifyOtp(phone, code.trim());
      if (isNewUser) {
        navigation?.navigate?.('AuthProfileSetup', { returnTo });
      } else if (returnTo) {
        navigation?.navigate?.(returnTo.screen, returnTo.params);
      } else {
        navigation?.navigate?.('AIDesignStudio');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Incorrect OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError(null);
    try {
      await requestOtp(phone);
    } catch (err) {
      setError('Could not resend the OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Verify your number</Text>
          <Text style={styles.title}>Enter the OTP</Text>
          <Text style={styles.subtitle}>We sent a 6-digit code to {phone}.</Text>

          <View style={styles.devBanner}>
            <Text style={styles.devBannerText}>Development mode — OTP is always 123456. A real SMS provider replaces this before launch.</Text>
          </View>

          <Text style={styles.label}>One-time code</Text>
          <TextInput
            style={styles.input}
            placeholder="123456"
            placeholderTextColor={SITE_COLORS.muted}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, loading && styles.disabled]} disabled={loading} onPress={submit}>
            <Text style={styles.primaryBtnText}>{loading ? 'Verifying…' : 'Verify & Continue'}</Text>
          </Pressable>

          <Pressable onPress={resend} disabled={resending} style={styles.resendBtn}>
            <Text style={styles.resendText}>{resending ? 'Resending…' : 'Resend OTP'}</Text>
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
  body: { flex: 1, maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.xl, paddingVertical: 100 },
  card: { width: '100%', maxWidth: 420, backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xxl },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 32, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted, lineHeight: 20, marginBottom: SPACE.lg },
  devBanner: { backgroundColor: SITE_COLORS.sand, padding: SPACE.md, marginBottom: SPACE.lg },
  devBannerText: { fontFamily: SITE_FONTS.body, fontSize: 10.5, color: SITE_COLORS.brown, lineHeight: 15 },
  label: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  input: { borderWidth: 1, borderColor: SITE_COLORS.line, backgroundColor: SITE_COLORS.ivory, paddingVertical: 13, paddingHorizontal: 14, fontSize: 18, letterSpacing: 4, color: SITE_COLORS.ink, marginBottom: SPACE.md },
  error: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginBottom: SPACE.md },
  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 14, alignItems: 'center', marginTop: SPACE.xs },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.85 },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: SITE_COLORS.white },
  resendBtn: { alignItems: 'center', marginTop: SPACE.lg },
  resendText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.brown },
});
