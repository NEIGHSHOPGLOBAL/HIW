import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../theme/theme';
import { loginProfessional } from '../services/professionalApi';

export default function ProfessionalLoginView({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !password) { setError('Enter your email and password.'); return; }
    setLoading(true);
    setError(null);
    try {
      await loginProfessional(email, password);
      navigation?.navigate?.('ProfessionalDashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <Header navigation={navigation} />
      <View style={styles.center}>
        <View style={styles.card}>
          <Text style={[TYPE.displaySm, { color: COLORS.ink, marginBottom: 4 }]}>Professional login</Text>
          <Text style={[TYPE.small, { color: COLORS.inkMuted, marginBottom: SPACE.xl }]}>Manage your profile, portfolio and leads.</Text>

          <TextInput style={styles.input} placeholder="Email" placeholderTextColor={COLORS.inkMuted} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <TextInput style={styles.input} placeholder="Password" placeholderTextColor={COLORS.inkMuted} value={password} onChangeText={setPassword} secureTextEntry />

          {!!error && <Text style={[TYPE.small, { color: COLORS.danger, marginBottom: SPACE.md }]}>{error}</Text>}

          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, loading && { opacity: 0.6 }]} disabled={loading} onPress={submit}>
            <Text style={styles.primaryBtnText}>{loading ? 'Logging in…' : 'Log in'}</Text>
          </Pressable>

          <Pressable onPress={() => navigation?.navigate?.('ProfessionalApply')}>
            <Text style={[TYPE.small, { color: COLORS.primary, textAlign: 'center', marginTop: SPACE.lg }]}>New here? List your business →</Text>
          </Pressable>

          <Text style={[TYPE.caption, { color: COLORS.inkMuted, textAlign: 'center', marginTop: SPACE.xl }]}>
            Demo login: demo@partner.test / DemoPartner123!
          </Text>
        </View>
      </View>
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: SPACE.lg },
  card: { width: '100%', maxWidth: 420, backgroundColor: COLORS.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.surfaceBorder, padding: SPACE.xl, ...SHADOW.card },
  input: { borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.input, paddingVertical: 11, paddingHorizontal: 14, fontSize: 13.5, color: COLORS.ink, backgroundColor: COLORS.background, marginBottom: SPACE.md },
  primaryBtn: { backgroundColor: COLORS.accent2, borderRadius: RADIUS.input, paddingVertical: 13, alignItems: 'center', marginTop: SPACE.xs },
  primaryBtnText: { ...TYPE.small, color: COLORS.surface, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
