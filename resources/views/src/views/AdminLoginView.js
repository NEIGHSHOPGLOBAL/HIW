import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW } from '../theme/theme';
import { adminLogin, setAdminSession } from '../services/adminApi';

export default function AdminLoginView({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { token, admin } = await adminLogin(email.trim(), password);
      setAdminSession(token, admin);
      navigation.replace('AdminDashboard');
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setError('Invalid email or password.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.card, SHADOW.card]}>
        <Text style={styles.brandMark}>HI</Text>
        <Text style={styles.title}>Home Interiors World</Text>
        <Text style={styles.subtitle}>Super Admin</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="admin@homeinteriorsworld.in"
            placeholderTextColor={COLORS.inkMuted}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={COLORS.inkMuted}
            secureTextEntry
            onSubmitEditing={submit}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [styles.submit, pressed && styles.submitPressed, loading && styles.submitDisabled]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color={COLORS.dark.text} /> : <Text style={styles.submitText}>Log In</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: '100vh',
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACE.xl,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.xxl,
    alignItems: 'stretch',
  },
  brandMark: {
    ...TYPE.displaySm,
    color: COLORS.accent,
    textAlign: 'center',
    marginBottom: SPACE.sm,
  },
  title: { ...TYPE.displaySm, color: COLORS.primary, textAlign: 'center' },
  subtitle: {
    ...TYPE.small,
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginBottom: SPACE.xl,
    marginTop: SPACE.xs,
  },
  field: { marginBottom: SPACE.lg },
  label: { ...TYPE.small, color: COLORS.inkMuted, marginBottom: SPACE.xs },
  input: {
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    ...TYPE.body,
    color: COLORS.ink,
    backgroundColor: COLORS.background,
  },
  error: {
    ...TYPE.small,
    color: COLORS.danger,
    marginBottom: SPACE.md,
    textAlign: 'center',
  },
  submit: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.input,
    paddingVertical: SPACE.md,
    alignItems: 'center',
    marginTop: SPACE.xs,
  },
  submitPressed: { opacity: 0.85 },
  submitDisabled: { opacity: 0.6 },
  submitText: { ...TYPE.bodySemibold, color: COLORS.dark.text },
});
