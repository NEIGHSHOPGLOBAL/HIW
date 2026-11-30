import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, ActivityIndicator, useWindowDimensions, Image } from 'react-native';
import Header from '../components/Header';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH } from '../theme/theme';
import {
  getProfessionalToken, clearProfessionalSession, fetchMyProfile, fetchMyLeads, updateMyLeadStatus,
  fetchMyVerification, submitMyVerification, fetchMyPortfolio, addMyPortfolioItem, deleteMyPortfolioItem,
  fetchListingPlans, checkoutPlan,
} from '../services/professionalApi';

const LEAD_STATUSES = ['new', 'contacted', 'in_discussion', 'closed', 'archived'];

const STATUS_COLOR = {
  new: COLORS.accent2, contacted: COLORS.warning, in_discussion: COLORS.primary, closed: COLORS.success, archived: COLORS.inkMuted,
};

export default function ProfessionalDashboardView({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [leads, setLeads] = useState([]);
  const [verification, setVerification] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [checkoutMsg, setCheckoutMsg] = useState(null);
  const [newItem, setNewItem] = useState({ title: '', description: '', imageUrl: '' });
  const { width } = useWindowDimensions();
  const isMobile = width < 860;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, l, v, pf, pl] = await Promise.all([
        fetchMyProfile(), fetchMyLeads(), fetchMyVerification(), fetchMyPortfolio(), fetchListingPlans(),
      ]);
      setProfile(p); setLeads(l); setVerification(v); setPortfolio(pf); setPlans(pl);
    } catch {
      navigation?.navigate?.('ProfessionalLogin');
    } finally {
      setLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    if (!getProfessionalToken()) { navigation?.navigate?.('ProfessionalLogin'); return; }
    loadAll();
  }, [loadAll, navigation]);

  const logout = () => { clearProfessionalSession(); navigation?.navigate?.('ProfessionalLogin'); };

  const setLeadStatus = async (leadId, status) => {
    try {
      const updated = await updateMyLeadStatus(leadId, status);
      setLeads((rows) => rows.map((r) => (r.id === leadId ? updated : r)));
    } catch { /* non-fatal */ }
  };

  const runVerification = async () => {
    setVerifying(true);
    try {
      const result = await submitMyVerification();
      setVerification(result);
    } catch { /* non-fatal */ } finally { setVerifying(false); }
  };

  const addPortfolioItem = async () => {
    if (!newItem.title) return;
    try {
      const item = await addMyPortfolioItem(newItem);
      setPortfolio((rows) => [...rows, item]);
      setNewItem({ title: '', description: '', imageUrl: '' });
    } catch { /* non-fatal */ }
  };

  const removePortfolioItem = async (id) => {
    try {
      await deleteMyPortfolioItem(id);
      setPortfolio((rows) => rows.filter((r) => r.id !== id));
    } catch { /* non-fatal */ }
  };

  const upgrade = async (planKey) => {
    try {
      const result = await checkoutPlan(planKey);
      setCheckoutMsg(`[Test mode] Payment successful — ref ${result.receipt?.gatewayRef || result.gatewayRef || 'MOCK'}`);
      const p = await fetchMyProfile();
      setProfile(p);
    } catch { setCheckoutMsg('Could not complete checkout — please try again.'); }
  };

  if (loading || !profile) {
    return (
      <View style={styles.root}>
        <Header navigation={navigation} />
        <View style={styles.centerBox}><ActivityIndicator color={COLORS.accent2} /></View>
      </View>
    );
  }

  const newLeadCount = leads.filter((l) => l.status === 'new').length;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />

      <View style={[styles.section, isMobile && styles.sectionMobile]}>
         <View style={[styles.workspaceHero, isMobile && styles.workspaceHeroMobile]}>
           <View style={styles.heroIdentity}>
             <View style={styles.heroAvatar}><Text style={styles.heroAvatarText}>{(profile.name || '?').charAt(0)}</Text></View>
             <View style={styles.heroCopy}>
               <Text style={styles.heroEyebrow}>PROFESSIONAL WORKSPACE</Text>
               <Text style={styles.heroTitle}>Welcome back, {profile.name.split(' ')[0]}</Text>
               <Text style={styles.heroSubtitle}>{profile.companyName || 'Your professional profile'}{profile.city ? ` · ${profile.city}` : ''}</Text>
             </View>
           </View>
           <View style={styles.heroActions}>
             <View style={styles.heroPlan}><Text style={styles.heroPlanLabel}>CURRENT PLAN</Text><Text style={styles.heroPlanValue}>{profile.planTier || 'free'}</Text></View>
             <Pressable onPress={logout} style={styles.logoutBtn}><Text style={styles.logoutText}>Log out</Text></Pressable>
           </View>
         </View>

        <View style={[styles.statRow, isMobile && styles.statRowMobile]}>
          <Stat label="Total leads" value={leads.length} />
          <Stat label="New leads" value={newLeadCount} highlight={newLeadCount > 0} />
          <Stat label="Verification" value={(verification?.status || 'not_verified').replace(/_/g, ' ')} />
          <Stat label="Plan" value={profile.planTier} />
        </View>

        {/* Plan upgrade */}
        <Panel title="Plan" action={<Pressable onPress={() => setPlanOpen((v) => !v)}><Text style={styles.linkText}>{planOpen ? 'Hide' : 'Manage plan'}</Text></Pressable>}>
          {!!checkoutMsg && <Text style={[TYPE.small, { color: COLORS.success, marginBottom: SPACE.sm }]}>{checkoutMsg}</Text>}
          {planOpen && (
            <View style={[styles.planGrid, isMobile && { flexDirection: 'column' }]}>
              {plans.map((p) => (
                <View key={p.id} style={[styles.planCard, profile.planTier === p.key && styles.planCardActive]}>
                  <Text style={[TYPE.bodySemibold, { color: COLORS.ink }]}>{p.name}</Text>
                  <Text style={[TYPE.displaySm, { color: COLORS.primary, marginVertical: 4 }]}>₹{p.priceInr}<Text style={TYPE.caption}>/{p.billingPeriod}</Text></Text>
                  {(p.features || []).map((f) => <Text key={f} style={[TYPE.caption, { color: COLORS.inkMuted, marginBottom: 2 }]}>• {f}</Text>)}
                  {profile.planTier === p.key ? (
                    <Text style={[TYPE.small, { color: COLORS.success, fontWeight: '700', marginTop: SPACE.sm }]}>Current plan</Text>
                  ) : (
                    <Pressable style={styles.smallBtn} onPress={() => upgrade(p.key)}><Text style={styles.smallBtnText}>Switch to {p.name}</Text></Pressable>
                  )}
                </View>
              ))}
            </View>
          )}
        </Panel>

        {/* Verification */}
        <Panel title="AI-assisted verification">
          <Text style={[TYPE.caption, { color: COLORS.inkMuted, marginBottom: SPACE.sm }]}>{verification?.disclaimer || 'AI-assisted indicator only — not a guarantee of identity, licensing, or business legitimacy.'}</Text>
          {!!verification?.aiSummary && <Text style={[TYPE.small, { color: COLORS.ink, marginBottom: SPACE.sm }]}>{verification.aiSummary}</Text>}
          {verification?.aiScore != null && <Text style={[TYPE.small, { color: COLORS.primary, fontWeight: '700', marginBottom: SPACE.sm }]}>Plausibility score: {verification.aiScore} / 100</Text>}
          {!!(verification?.flags?.length) && (
            <View style={{ marginBottom: SPACE.sm }}>
              {verification.flags.map((f, i) => <Text key={i} style={[TYPE.caption, { color: COLORS.warning }]}>⚠ {f}</Text>)}
            </View>
          )}
          <Pressable style={[styles.smallBtn, verifying && { opacity: 0.6 }]} disabled={verifying} onPress={runVerification}>
            <Text style={styles.smallBtnText}>{verifying ? 'Running check…' : 'Run verification check'}</Text>
          </Pressable>
        </Panel>

        {/* Portfolio */}
        <Panel title={`Portfolio (${portfolio.length})`}>
          {portfolio.map((item) => (
            <View key={item.id} style={styles.listRow}>
               {!!item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.portfolioThumb} resizeMode="cover" />}
               <View style={{ flex: 1 }}>
                <Text style={[TYPE.small, { fontWeight: '700', color: COLORS.ink }]}>{item.title}</Text>
                {!!item.description && <Text style={[TYPE.caption, { color: COLORS.inkMuted }]}>{item.description}</Text>}
              </View>
              <Pressable onPress={() => removePortfolioItem(item.id)}><Text style={[TYPE.caption, { color: COLORS.danger, fontWeight: '700' }]}>Remove</Text></Pressable>
            </View>
          ))}
          <View style={[styles.addRow, isMobile && { flexDirection: 'column' }]}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Project title" placeholderTextColor={COLORS.inkMuted} value={newItem.title} onChangeText={(v) => setNewItem((f) => ({ ...f, title: v }))} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Description" placeholderTextColor={COLORS.inkMuted} value={newItem.description} onChangeText={(v) => setNewItem((f) => ({ ...f, description: v }))} />
            <Pressable style={styles.smallBtn} onPress={addPortfolioItem}><Text style={styles.smallBtnText}>Add</Text></Pressable>
          </View>
        </Panel>

        {/* Leads */}
        <Panel title={`Leads (${leads.length})`}>
          {leads.length === 0 && <Text style={[TYPE.small, { color: COLORS.inkMuted }]}>No leads yet — they'll appear here as homeowners send enquiries.</Text>}
          {leads.map((lead) => (
            <View key={lead.id} style={styles.leadRow}>
              <View style={{ flex: 1, minWidth: 160 }}>
                <Text style={[TYPE.small, { fontWeight: '700', color: COLORS.ink }]}>{lead.name}</Text>
                <Text style={[TYPE.caption, { color: COLORS.inkMuted }]}>{lead.email}{lead.phone ? ` · ${lead.phone}` : ''}</Text>
                {!!lead.message && <Text style={[TYPE.caption, { color: COLORS.inkMuted, marginTop: 2 }]} numberOfLines={2}>{lead.message}</Text>}
              </View>
              <View style={styles.statusGroup}>
                {LEAD_STATUSES.map((s) => (
                  <Pressable key={s} style={[styles.statusChip, lead.status === s && { backgroundColor: STATUS_COLOR[s], borderColor: STATUS_COLOR[s] }]} onPress={() => setLeadStatus(lead.id, s)}>
                    <Text style={[styles.statusChipText, lead.status === s && { color: COLORS.surface }]}>{s.replace('_', ' ')}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </Panel>
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <View style={[styles.statCard, highlight && styles.statCardHighlight]}>
      <Text style={[TYPE.caption, { color: COLORS.inkMuted }]}>{label}</Text>
      <Text style={[TYPE.displaySm, { color: highlight ? COLORS.accent2 : COLORS.ink, textTransform: 'capitalize' }]}>{value}</Text>
    </View>
  );
}

function Panel({ title, action, children }) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <Text style={[TYPE.bodySemibold, { color: COLORS.ink }]}>{title}</Text>
        {action}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
  section: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xxl },
  sectionMobile: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.xl },
  workspaceHero: { backgroundColor: COLORS.primary, borderRadius: RADIUS.card, padding: SPACE.xl, marginBottom: SPACE.xl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden' },
  workspaceHeroMobile: { flexDirection: 'column', alignItems: 'stretch', gap: SPACE.lg },
  heroIdentity: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  heroAvatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.28)' },
  heroAvatarText: { ...TYPE.displaySm, color: COLORS.surface },
  heroCopy: { flexShrink: 1 },
  heroEyebrow: { ...TYPE.caption, color: 'rgba(255,255,255,0.72)', fontWeight: '700', letterSpacing: 1.4, marginBottom: 5 },
  heroTitle: { ...TYPE.displaySm, color: COLORS.surface },
  heroSubtitle: { ...TYPE.small, color: 'rgba(255,255,255,0.72)', marginTop: 3 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: SPACE.lg },
  heroPlan: { paddingLeft: SPACE.lg, borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.22)' },
  heroPlanLabel: { ...TYPE.caption, color: 'rgba(255,255,255,0.62)', letterSpacing: 1 },
  heroPlanValue: { ...TYPE.bodySemibold, color: COLORS.accent, textTransform: 'capitalize', marginTop: 2 },
  logoutBtn: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', borderRadius: RADIUS.input, paddingVertical: 9, paddingHorizontal: 13 },
  logoutText: { ...TYPE.caption, color: COLORS.surface, fontWeight: '700' },
  statRow: { flexDirection: 'row', gap: SPACE.md, marginBottom: SPACE.xl, flexWrap: 'wrap' },
  statRowMobile: { flexDirection: 'column' },
  statCard: { flex: 1, minWidth: 140, backgroundColor: COLORS.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.surfaceBorder, padding: SPACE.lg, ...SHADOW.card },
  statCardHighlight: { borderColor: COLORS.accent2 },
  panel: { backgroundColor: COLORS.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.surfaceBorder, padding: SPACE.xl, marginBottom: SPACE.lg, ...SHADOW.card },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.lg, paddingBottom: SPACE.md, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  linkText: { ...TYPE.small, color: COLORS.primary, fontWeight: '700' },
  planGrid: { flexDirection: 'row', gap: SPACE.md },
  planCard: { flex: 1, borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.input, padding: SPACE.md },
  planCardActive: { borderColor: COLORS.success },
  smallBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.input, paddingVertical: 9, paddingHorizontal: 14, alignSelf: 'flex-start', marginTop: SPACE.sm },
  smallBtnText: { ...TYPE.caption, color: COLORS.surface, fontWeight: '700' },
  listRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACE.md, paddingVertical: SPACE.md, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  portfolioThumb: { width: 58, height: 48, borderRadius: RADIUS.input, backgroundColor: COLORS.surfaceBorder },
  addRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.md, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.input, paddingVertical: 9, paddingHorizontal: 12, fontSize: 13, color: COLORS.ink, backgroundColor: COLORS.background },
  leadRow: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACE.md, paddingVertical: SPACE.md, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder, flexWrap: 'wrap' },
  statusGroup: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', maxWidth: 420 },
  statusChip: { borderWidth: 1, borderColor: COLORS.surfaceBorder, borderRadius: RADIUS.chip, paddingVertical: 5, paddingHorizontal: 10 },
  statusChipText: { fontSize: 10.5, fontWeight: '600', color: COLORS.inkMuted, textTransform: 'capitalize' },
});
