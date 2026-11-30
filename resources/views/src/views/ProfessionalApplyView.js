import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, useWindowDimensions } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH } from '../theme/theme';
import { applyAsProfessional } from '../services/professionalApi';

const SPECIALIZATIONS = ['Residential', 'Commercial', 'Modular Kitchen', 'Full-home Turnkey', 'Luxury Villas', 'Office Interiors'];

const FIELD_LABELS = {
  name: 'Full name *', email: 'Email *', password: 'Password (min 8 characters) *', phone: 'Phone',
  companyName: 'Business / studio name', city: 'City *', state: 'State', website: 'Website',
  linkedinUrl: 'LinkedIn URL', yearsExperience: 'Years of experience', bio: 'Short bio',
  businessDescription: 'About your business',
};

export default function ProfessionalApplyView({ navigation }) {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', companyName: '', specialization: '', city: '',
    state: '', website: '', linkedinUrl: '', yearsExperience: '', bio: '', businessDescription: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const { width } = useWindowDimensions();
  const isMobile = width < 760;

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setError(null);
    if (!form.name || !form.email || !form.password || !form.specialization || !form.city) {
      setError('Please fill in all required fields (name, email, password, specialization, city).');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await applyAsProfessional({ ...form, yearsExperience: form.yearsExperience ? Number(form.yearsExperience) : undefined });
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not submit your application — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <View style={styles.root}>
        <Header navigation={navigation} />
        <View style={styles.doneBox}>
          <Text style={[TYPE.displaySm, { color: COLORS.ink, marginBottom: SPACE.sm }]}>You're listed! 🎉</Text>
          <Text style={[TYPE.body, { color: COLORS.inkMuted, marginBottom: SPACE.xl, textAlign: 'center', maxWidth: 440 }]}>
            Your profile is now live in the directory. Log in any time to complete your profile, add portfolio items and manage leads.
          </Text>
          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]} onPress={() => navigation?.navigate?.('ProfessionalLogin')}>
            <Text style={styles.primaryBtnText}>Go to professional login →</Text>
          </Pressable>
        </View>
        <Footer />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={[styles.section, isMobile && styles.sectionMobile]}>
        <Text style={[TYPE.caption, styles.eyebrow]}>LIST YOUR BUSINESS</Text>
        <Text style={[TYPE.displayMd, { color: COLORS.ink, marginBottom: SPACE.sm }]}>Join the professional directory</Text>
        <Text style={[TYPE.body, { color: COLORS.inkMuted, marginBottom: SPACE.xl, maxWidth: 560 }]}>
          Create a free listing in minutes. No mandatory manual approval — your profile goes live immediately and you can add verification evidence any time from your dashboard.
        </Text>

        <View style={styles.formCard}>
          <Text style={[TYPE.bodySemibold, styles.formSectionTitle]}>Account</Text>
          <Field label={FIELD_LABELS.name} value={form.name} onChangeText={(v) => update('name', v)} />
          <Field label={FIELD_LABELS.email} value={form.email} onChangeText={(v) => update('email', v)} keyboardType="email-address" />
          <Field label={FIELD_LABELS.password} value={form.password} onChangeText={(v) => update('password', v)} secureTextEntry />
          <Field label={FIELD_LABELS.phone} value={form.phone} onChangeText={(v) => update('phone', v)} />

          <Text style={[TYPE.bodySemibold, styles.formSectionTitle]}>Business</Text>
          <Field label={FIELD_LABELS.companyName} value={form.companyName} onChangeText={(v) => update('companyName', v)} />
          <Text style={styles.fieldLabel}>Specialization *</Text>
          <View style={styles.chipRow}>
            {SPECIALIZATIONS.map((s) => (
              <Pressable key={s} style={[styles.chip, form.specialization === s && styles.chipActive]} onPress={() => update('specialization', s)}>
                <Text style={[styles.chipText, form.specialization === s && styles.chipTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>
          <Field label={FIELD_LABELS.city} value={form.city} onChangeText={(v) => update('city', v)} />
          <Field label={FIELD_LABELS.state} value={form.state} onChangeText={(v) => update('state', v)} />
          <Field label={FIELD_LABELS.yearsExperience} value={form.yearsExperience} onChangeText={(v) => update('yearsExperience', v)} keyboardType="numeric" />
          <Field label={FIELD_LABELS.website} value={form.website} onChangeText={(v) => update('website', v)} />
          <Field label={FIELD_LABELS.linkedinUrl} value={form.linkedinUrl} onChangeText={(v) => update('linkedinUrl', v)} />

          <Text style={[TYPE.bodySemibold, styles.formSectionTitle]}>About</Text>
          <Field label={FIELD_LABELS.bio} value={form.bio} onChangeText={(v) => update('bio', v)} multiline />
          <Field label={FIELD_LABELS.businessDescription} value={form.businessDescription} onChangeText={(v) => update('businessDescription', v)} multiline tall />

          {!!error && <Text style={[TYPE.small, { color: COLORS.danger, marginBottom: SPACE.md }]}>{error}</Text>}

          <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, submitting && { opacity: 0.6 }]} disabled={submitting} onPress={submit}>
            <Text style={styles.primaryBtnText}>{submitting ? 'Submitting…' : 'Submit application'}</Text>
          </Pressable>
          <Pressable onPress={() => navigation?.navigate?.('ProfessionalLogin')}>
            <Text style={[TYPE.small, { color: COLORS.primary, textAlign: 'center', marginTop: SPACE.md }]}>Already listed? Log in →</Text>
          </Pressable>
        </View>
      </View>
      <Footer />
    </ScrollView>
  );
}

function Field({ label, multiline, tall, ...props }) {
  return (
    <View style={{ marginBottom: SPACE.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && (tall ? styles.textareaTall : styles.textarea)]}
        placeholderTextColor={COLORS.inkMuted}
        multiline={multiline}
        numberOfLines={multiline ? (tall ? 5 : 3) : 1}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  section: { maxWidth: 760, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xxl },
  sectionMobile: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.xl },
  eyebrow: { color: COLORS.accent2, fontWeight: '700', letterSpacing: 1.5, marginBottom: SPACE.sm },
  formCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.surfaceBorder, padding: SPACE.xl, ...SHADOW.card },
  formSectionTitle: { color: COLORS.primary, marginBottom: SPACE.md, marginTop: SPACE.sm },
  fieldLabel: { ...TYPE.caption, fontWeight: '600', color: COLORS.inkMuted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.input, paddingVertical: 10, paddingHorizontal: 14, fontSize: 13.5, color: COLORS.ink, backgroundColor: COLORS.background },
  textarea: { height: 70, textAlignVertical: 'top' },
  textareaTall: { height: 110, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACE.md },
  chip: { borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.chip, paddingVertical: 7, paddingHorizontal: 13, backgroundColor: COLORS.background },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted },
  chipTextActive: { color: COLORS.surface },
  primaryBtn: { backgroundColor: COLORS.accent2, borderRadius: RADIUS.input, paddingVertical: 13, alignItems: 'center' },
  primaryBtnText: { ...TYPE.small, color: COLORS.surface, fontWeight: '700' },
  pressed: { opacity: 0.85 },
  doneBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 100, paddingHorizontal: SPACE.xl },
});
