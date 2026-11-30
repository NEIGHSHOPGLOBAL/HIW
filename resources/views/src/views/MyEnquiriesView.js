import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { fetchMyEnquiries, fetchSavedProfessionals } from '../services/connectionsApi';

/** Professional connection history (user.md §11). */
export default function MyEnquiriesView({ navigation }) {
  const [enquiries, setEnquiries] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMyEnquiries(), fetchSavedProfessionals()])
      .then(([e, s]) => { setEnquiries(e); setSaved(s); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <Text style={styles.eyebrow}>Account</Text>
        <Text style={styles.title}>Professional Connections</Text>
        <Text style={styles.subtitle}>Every enquiry you've sent to a designer, architect or contractor, and the professionals you've saved.</Text>

        {loading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="small" color={SITE_COLORS.brown} /></View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Enquiries sent</Text>
            {enquiries.length === 0 ? (
              <Text style={styles.emptyText}>You haven't contacted any professionals yet.</Text>
            ) : (
              <View style={styles.list}>
                {enquiries.map((lead) => (
                  <View key={lead.id} style={styles.row}>
                    <View style={styles.rowMain}>
                      <Text style={styles.rowTitle}>{lead.name}</Text>
                      <Text style={styles.rowMeta}>{new Date(lead.createdAt).toLocaleDateString()} · {lead.source.replace('_', ' ')}</Text>
                      {lead.message ? <Text style={styles.rowMessage} numberOfLines={2}>{lead.message}</Text> : null}
                    </View>
                    <Text style={styles.statusPill}>{lead.status.replace('_', ' ')}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={[styles.sectionTitle, { marginTop: SPACE.xxl }]}>Saved professionals</Text>
            {saved.length === 0 ? (
              <Text style={styles.emptyText}>You haven't saved any professionals yet.</Text>
            ) : (
              <View style={styles.list}>
                {saved.map((s) => (
                  <Pressable key={s.professionalId} style={styles.row} onPress={() => navigation?.navigate?.('ProfessionalProfile', { id: s.professionalId })}>
                    <View style={styles.rowMain}>
                      <Text style={styles.rowTitle}>{s.professional?.name || `Professional #${s.professionalId}`}</Text>
                      <Text style={styles.rowMeta}>{s.professional?.companyName} {s.professional?.city ? `· ${s.professional.city}` : ''}</Text>
                    </View>
                    <Text style={styles.viewLink}>View profile →</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </>
        )}
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory },
  rootContent: { flexGrow: 1 },
  body: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 100, minHeight: 400 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  title: { fontFamily: SITE_FONTS.display, fontSize: 36, color: SITE_COLORS.ink, marginBottom: SPACE.sm },
  subtitle: { fontFamily: SITE_FONTS.body, fontSize: 14, color: SITE_COLORS.muted, maxWidth: 560, lineHeight: 22, marginBottom: SPACE.xxl },
  loadingWrap: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  sectionTitle: { fontFamily: SITE_FONTS.display, fontSize: 20, color: SITE_COLORS.ink, marginBottom: SPACE.md },
  emptyText: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted },
  list: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACE.lg, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line, gap: SPACE.md },
  rowMain: { flex: 1 },
  rowTitle: { fontFamily: SITE_FONTS.body, fontSize: 13, fontWeight: '700', color: SITE_COLORS.ink },
  rowMeta: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted, marginTop: 2 },
  rowMessage: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted, marginTop: SPACE.xs },
  statusPill: { fontFamily: SITE_FONTS.body, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: SITE_COLORS.brown, borderWidth: 1, borderColor: SITE_COLORS.brown, paddingVertical: 4, paddingHorizontal: 9 },
  viewLink: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.brown },
});
