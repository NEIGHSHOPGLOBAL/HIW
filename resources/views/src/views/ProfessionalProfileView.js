import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, ActivityIndicator, Image, useWindowDimensions } from 'react-native';
import ProfessionalHeader from '../components/ProfessionalHeader';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH } from '../theme/theme';
import { fetchProfessional, submitProfileInquiry } from '../services/professionalApi';
import { PRO_COLORS as C, PRO_TYPE, PRO_SHADOW, professionalMediaUrl } from '../theme/professionalTheme';

const PROFILE_FALLBACK_IMAGE = '/uploads/professionals/showcase-living.jpg';

const VERIFICATION_LABEL = {
  manually_verified: { label: '✓ Manually verified', color: COLORS.success },
  ai_review_completed: { label: 'AI reviewed', color: COLORS.warning },
  pending: { label: 'Verification pending', color: COLORS.inkMuted },
  needs_review: { label: 'Needs review', color: COLORS.warning },
  not_verified: { label: 'Not verified', color: COLORS.inkMuted },
};

export default function ProfessionalProfileView({ navigation, route }) {
  const id = route?.params?.id;
  const [pro, setPro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { width } = useWindowDimensions();
  const isMobile = width < 760;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchProfessional(id)
      .then(setPro)
      .catch(() => setError('Could not load this professional.'))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const send = async () => {
    if (!form.name || !form.email) { setError('Name and email are required.'); return; }
    setSending(true);
    setError(null);
    try {
      await submitProfileInquiry({ ...form, professionalId: id });
      setSent(true);
    } catch {
      setError('Could not send your enquiry — please try again.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.root}>
         <ProfessionalHeader navigation={navigation} />
        <View style={styles.centerBox}><ActivityIndicator color={COLORS.accent2} /></View>
      </View>
    );
  }

  if (!pro) {
    return (
      <View style={styles.root}>
         <ProfessionalHeader navigation={navigation} />
        <View style={styles.centerBox}><Text style={[TYPE.body, { color: COLORS.inkMuted }]}>Professional not found.</Text></View>
      </View>
    );
  }

  const badge = VERIFICATION_LABEL[pro.verification?.status];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
         <ProfessionalHeader navigation={navigation} />

      <View style={styles.hero}>
          <Image source={{ uri: professionalMediaUrl(pro.profileImageUrl || PROFILE_FALLBACK_IMAGE) }} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroOverlay} />
      </View>

      <View style={[styles.contentWrap, isMobile && styles.contentWrapMobile]}>
        <View style={[styles.layout, isMobile && styles.layoutMobile]}>
          <View style={styles.main}>
            <View style={styles.identityRow}>
              <View style={styles.avatarCircle}><Image source={{ uri: professionalMediaUrl(pro.profileImageUrl || PROFILE_FALLBACK_IMAGE) }} style={styles.avatarImage} /></View>
              <View style={{ flex: 1 }}>
                 <Text style={[PRO_TYPE.display, { color: '#FFFFFF', fontSize: 28 }]}>{pro.name}</Text>
                 {!!pro.companyName && <Text style={[PRO_TYPE.body, { color: '#A7A7B0', fontSize: 14 }]}>{pro.companyName}</Text>}
              </View>
              {badge && (
                <View style={[styles.badgePill, { backgroundColor: `${badge.color}1A` }]}>
                  <Text style={[styles.badgePillText, { color: badge.color }]}>{badge.label}</Text>
                </View>
              )}
            </View>

            <View style={styles.metaRow}>
              {!!pro.specialization && <Text style={styles.metaTag}>{pro.specialization}</Text>}
              {!!pro.city && <Text style={styles.metaTag}>{pro.city}{pro.state ? `, ${pro.state}` : ''}</Text>}
              {!!pro.yearsExperience && <Text style={styles.metaTag}>{pro.yearsExperience}+ yrs experience</Text>}
              {!!(pro.categories?.length) && pro.categories.map((c) => <Text key={c} style={styles.metaTag}>{c}</Text>)}
            </View>

            {!!pro.businessDescription && (
              <View style={styles.block}>
                <Text style={[TYPE.bodySemibold, styles.blockTitle]}>About</Text>
                <Text style={[TYPE.body, styles.blockBody]}>{pro.businessDescription}</Text>
              </View>
            )}
            {!pro.businessDescription && !!pro.bio && (
              <View style={styles.block}>
                <Text style={[TYPE.bodySemibold, styles.blockTitle]}>About</Text>
                <Text style={[TYPE.body, styles.blockBody]}>{pro.bio}</Text>
              </View>
            )}

            <View style={styles.block}>
              <Text style={[TYPE.bodySemibold, styles.blockTitle]}>Portfolio ({(pro.portfolio || []).length})</Text>
              {(pro.portfolio || []).length === 0 && <Text style={[TYPE.small, { color: COLORS.inkMuted }]}>No portfolio items shared yet.</Text>}
              <View style={styles.portfolioGrid}>
                {(pro.portfolio || []).map((item) => (
                  <View key={item.id} style={styles.portfolioCard}>
                    {!!item.imageUrl && <Image source={{ uri: professionalMediaUrl(item.imageUrl) }} style={styles.portfolioImage} resizeMode="cover" />}
                    <Text style={[TYPE.small, styles.portfolioTitle]}>{item.title}</Text>
                    {!!item.description && <Text style={[PRO_TYPE.body, { color: '#92929B', fontSize: 11, paddingHorizontal: 10 }]}>{item.description}</Text>}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.block}>
              <Text style={[TYPE.bodySemibold, styles.blockTitle]}>Credentials ({(pro.credentials || []).length})</Text>
              {(pro.credentials || []).length === 0 && <Text style={[TYPE.small, { color: COLORS.inkMuted }]}>No credentials listed yet.</Text>}
              {(pro.credentials || []).map((c) => (
                <View key={c.id} style={styles.credentialRow}>
                  <View style={styles.credentialDot} />
                  <Text style={[PRO_TYPE.body, { color: '#D7D7DE', fontSize: 12 }]}>{c.title}{c.issuer ? ` — ${c.issuer}` : ''}{c.issuedYear ? ` · ${c.issuedYear}` : ''}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sidebar}>
            <View style={styles.inquiryCard}>
              {sent ? (
                <>
                  <Text style={[TYPE.bodySemibold, { color: COLORS.success, marginBottom: 6 }]}>Enquiry sent ✓</Text>
                  <Text style={[PRO_TYPE.body, { color: '#A7A7B0', fontSize: 12 }]}>{pro.name} will get back to you using the contact details you shared.</Text>
                </>
              ) : (
                <>
                  <Text style={[PRO_TYPE.display, { color: '#FFFFFF', fontSize: 18, marginBottom: 4 }]}>Send an enquiry</Text>
                  <Text style={[PRO_TYPE.body, { color: '#A7A7B0', fontSize: 12, marginBottom: SPACE.md }]}>Tell {pro.name.split(' ')[0]} a little about your project.</Text>
                  <TextInput style={styles.input} placeholder="Your name" placeholderTextColor="#92929B" value={form.name} onChangeText={(v) => update('name', v)} />
                  <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#92929B" value={form.email} onChangeText={(v) => update('email', v)} />
                  <TextInput style={styles.input} placeholder="Phone (optional)" placeholderTextColor="#92929B" value={form.phone} onChangeText={(v) => update('phone', v)} />
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Tell us about your project…"
                    placeholderTextColor="#92929B"
                    value={form.message}
                    onChangeText={(v) => update('message', v)}
                    multiline
                    numberOfLines={4}
                  />
                  {!!error && <Text style={[TYPE.caption, { color: COLORS.danger, marginBottom: SPACE.sm }]}>{error}</Text>}
                  <Pressable style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]} disabled={sending} onPress={send}>
                    <Text style={styles.sendBtnText}>{sending ? 'Sending…' : 'Send enquiry'}</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </View>
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#141417' },
  rootContent: { flexGrow: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
  hero: { height: 330, position: 'relative' },
  heroImage: { ...StyleSheet.absoluteFillObject },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,24,67,0.38)' },
  contentWrap: { maxWidth: 1200, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, marginTop: -92, paddingBottom: SPACE.xxxl },
  contentWrapMobile: { paddingHorizontal: SPACE.lg, marginTop: -40 },
  layout: { flexDirection: 'row', gap: SPACE.xl, alignItems: 'flex-start' },
  layoutMobile: { flexDirection: 'column' },
  main: { flex: 1, backgroundColor: '#1A1A1F', borderRadius: 2, padding: SPACE.xl, borderWidth: 1, borderColor: '#2B2B32' },
  sidebar: { width: 320 },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginBottom: SPACE.lg },
  avatarCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#1A1A1F', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  avatarInitial: { ...PRO_TYPE.display, color: '#FFFFFF', fontSize: 28 },
  badgePill: { borderRadius: RADIUS.chip, paddingVertical: 6, paddingHorizontal: 12 },
  badgePillText: { fontSize: 11.5, fontWeight: '700' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACE.xl },
  metaTag: { ...PRO_TYPE.body, fontSize: 11, fontWeight: '600', color: '#9DBAFF', backgroundColor: '#1F315D', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: '#2D4D91' },
  block: { marginBottom: SPACE.xl },
  blockTitle: { ...PRO_TYPE.display, color: '#FFFFFF', fontSize: 18, marginBottom: SPACE.sm },
  blockBody: { ...PRO_TYPE.body, color: '#A7A7B0', lineHeight: 23, fontSize: 13 },
  portfolioGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  portfolioCard: { width: 190, backgroundColor: '#202025', borderRadius: 4, overflow: 'hidden', borderWidth: 1, borderColor: '#303038', paddingBottom: 10 },
  portfolioImage: { width: '100%', height: 128, marginBottom: 8, backgroundColor: C.sky },
  portfolioTitle: { ...PRO_TYPE.body, fontWeight: '600', color: '#FFFFFF', paddingHorizontal: 10 },
  credentialRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  credentialDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent },
  inquiryCard: { backgroundColor: '#1A1A1F', borderRadius: 2, padding: SPACE.xl, borderWidth: 1, borderColor: '#2B2B32', ...PRO_SHADOW.card },
  input: { borderWidth: 1, borderColor: '#34343B', borderRadius: 8, paddingVertical: 11, paddingHorizontal: 14, fontSize: 13.5, color: '#FFFFFF', marginBottom: SPACE.sm, backgroundColor: '#242429' },
  textarea: { height: 90, textAlignVertical: 'top' },
  sendBtn: { backgroundColor: C.blue, borderRadius: 8, paddingVertical: 13, alignItems: 'center', marginTop: SPACE.xs },
  sendBtnText: { ...TYPE.small, color: COLORS.surface, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
