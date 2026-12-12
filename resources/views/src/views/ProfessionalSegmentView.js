import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import ProfessionalSegment from '../components/Professionals/ProfessionalSegment';
import {
  mapApplyPayloadToApi,
  mapDashboardProfessional,
  mapDirectoryProfessional,
  mapLeadStatusToApi,
  mapLeadToUi,
  mapPortfolioItemToApi,
  mapPortfolioItemToUi,
  mapProfileUpdateToApi,
  composeEnquiryMessage,
  mapVerificationStatusToUi,
} from '../components/Professionals/professionalMappers';
import { resolveMediaUrl } from '../utils/resolveApiUrl';
import {
  addMyCredential,
  addMyPortfolioItem,
  applyAsProfessional,
  checkoutPlan,
  clearProfessionalSession,
  deleteMyPortfolioItem,
  fetchListingPlans,
  fetchMyLeads,
  fetchMyPortfolio,
  fetchMyProfile,
  fetchMyVerification,
  fetchProfessional,
  fetchProfessionalDirectory,
  getProfessionalToken,
  loginProfessional,
  submitMyVerification,
  submitProfileInquiry,
  updateMyLeadStatus,
  updateMyProfile,
} from '../services/professionalApi';

const ROUTE_SCREEN = {
  Professionals: 'directory',
  ProfessionalProfile: 'public-profile',
  ProfessionalApply: 'apply',
  ProfessionalLogin: 'login',
  ProfessionalDashboard: 'dashboard',
};

/**
 * Wired host for the professional-segment UI.
 * Loads directory / profile / dashboard data from the existing API and maps
 * callbacks so apply, login, enquiry, portfolio, verification, leads and checkout work.
 */
export default function ProfessionalSegmentView({ navigation, route }) {
  const routeName = route?.name || 'Professionals';
  const routeId = route?.params?.id;
  const initialScreen = ROUTE_SCREEN[routeName] || 'directory';

  const [loading, setLoading] = useState(true);
  const [professionals, setProfessionals] = useState([]);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [me, setMe] = useState(null);
  const [leads, setLeads] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);

  const loadDirectory = useCallback(async () => {
    try {
      const list = await fetchProfessionalDirectory({});
      setProfessionals((list || []).map(mapDirectoryProfessional));
      return true;
    } catch (e) {
      setProfessionals([]);
      throw e;
    }
  }, []);

  const loadPlans = useCallback(async () => {
    try {
      const list = await fetchListingPlans();
      setPlans((list || []).map((p, index) => ({
        key: p.key,
        name: p.name,
        priceInr: p.priceInr,
        billingPeriod: p.billingPeriod,
        features: p.features || [],
        popular: p.key === 'growth' || index === 1,
        active: true,
      })));
    } catch {
      setPlans([]);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!getProfessionalToken()) {
      setMe(null);
      setLeads([]);
      return null;
    }
    // Login itself should not fail just because an optional dashboard panel
    // (leads, verification, or portfolio) is temporarily unavailable.
    const [profileResult, leadsResult, verificationResult, portfolioResult] = await Promise.allSettled([
      fetchMyProfile(),
      fetchMyLeads(),
      fetchMyVerification(),
      fetchMyPortfolio(),
    ]);
    if (profileResult.status === 'rejected') throw profileResult.reason;
    const profile = profileResult.value;
    const myLeads = leadsResult.status === 'fulfilled' ? leadsResult.value : [];
    const verification = verificationResult.status === 'fulfilled' ? verificationResult.value : null;
    const portfolio = portfolioResult.status === 'fulfilled' ? portfolioResult.value : [];
    const mapped = mapDashboardProfessional(profile, { portfolio, verification });
    setMe(mapped);
    setLeads((myLeads || []).map(mapLeadToUi));
    return mapped;
  }, []);

  const loadSelected = useCallback(async (id) => {
    if (!id) {
      setSelectedProfessional(null);
      return;
    }
    const detail = await fetchProfessional(id);
    const mapped = mapDirectoryProfessional(detail);
    // Prefer real portfolio images from the detail endpoint when present.
    if (Array.isArray(detail.portfolio) && detail.portfolio.length) {
      mapped.portfolioImages = detail.portfolio
        .map((item) => item.imageUrl)
        .filter(Boolean)
        .map((url) => resolveMediaUrl(url));
      if (!mapped.portfolioImages.length) mapped.portfolioImages = [mapped.cover];
      mapped.projects = detail.portfolio.length;
    }
    if (detail.verification?.status) {
      mapped.verificationStatus = mapVerificationStatusToUi(detail.verification.status);
    }
    setSelectedProfessional(mapped);
  }, []);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await loadPlans();
      if (initialScreen === 'dashboard') {
        if (!getProfessionalToken()) {
          navigation?.replace?.('ProfessionalLogin');
          return;
        }
        await loadDashboard();
      } else if (initialScreen === 'public-profile' && routeId) {
        await Promise.all([loadDirectory(), loadSelected(routeId)]);
      } else if (initialScreen === 'login' || initialScreen === 'apply') {
        if (getProfessionalToken() && initialScreen === 'login') {
          await loadDashboard();
          navigation?.replace?.('ProfessionalDashboard');
          return;
        }
        try { await loadDirectory(); } catch { /* apply/login can still render without directory */ }
      } else {
        await loadDirectory();
        if (getProfessionalToken()) {
          try { await loadDashboard(); } catch { /* ignore stale token */ }
        }
      }
    } catch (e) {
      const message = e?.message === 'Network Error'
        ? 'Cannot reach the API. Make sure the backend is running on port 3000, then retry.'
        : (e?.message || 'Could not load professional data.');
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [initialScreen, routeId, loadDirectory, loadDashboard, loadPlans, loadSelected, navigation]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const handleNavigate = useCallback((screen, meta = {}) => {
    // Keep success / enquiry as in-component screens so the UI flow is not interrupted.
    if (screen === 'success' || screen === 'enquiry') return;
    if (screen === 'directory') navigation?.navigate?.('Professionals');
    else if (screen === 'apply') navigation?.navigate?.('ProfessionalApply');
    else if (screen === 'login') navigation?.navigate?.('ProfessionalLogin');
    else if (screen === 'dashboard') navigation?.navigate?.('ProfessionalDashboard');
    else if (screen === 'public-profile' && meta.professionalId) {
      navigation?.navigate?.('ProfessionalProfile', { id: meta.professionalId });
    }
  }, [navigation]);

  const callbacks = useMemo(() => ({
    onHomePress: () => navigation?.navigate?.('Home'),
    onNavigate: handleNavigate,
    onApply: async (payload) => {
      await applyAsProfessional(mapApplyPayloadToApi(payload));
      const session = await loginProfessional(payload.email, payload.password);
      const mapped = mapDashboardProfessional(session.professional, {
        portfolio: [],
        verification: { status: 'not_verified' },
      });
      setMe(mapped);
      return { professional: mapped };
    },
    onLogin: async ({ email, password }) => {
      const session = await loginProfessional(email, password);
      const mapped = await loadDashboard();
      return { professional: mapped || mapDashboardProfessional(session.professional) };
    },
    onLogout: () => {
      clearProfessionalSession();
      setMe(null);
      setLeads([]);
      navigation?.navigate?.('Professionals');
    },
    onUpdateProfile: async (profile) => {
      const updated = await updateMyProfile(mapProfileUpdateToApi(profile));
      const mapped = mapDashboardProfessional(updated, {
        portfolio: profile.portfolio || [],
        verification: { status: profile.verificationStatus },
      });
      // Keep UI portfolio / verification labels after profile save.
      mapped.portfolio = profile.portfolio || [];
      mapped.verificationStatus = profile.verificationStatus;
      setMe(mapped);
      return mapped;
    },
    onSavePortfolio: async (item) => {
      const created = await addMyPortfolioItem(mapPortfolioItemToApi(item));
      return mapPortfolioItemToUi(created);
    },
    onDeletePortfolio: async (id) => {
      await deleteMyPortfolioItem(id);
    },
    onSubmitVerification: async (evidence) => {
      if (evidence.website) {
        await updateMyProfile({ website: evidence.website });
      }
      if (evidence.reference || evidence.documentType) {
        await addMyCredential({
          type: 'verification_evidence',
          title: evidence.documentType || 'Verification evidence',
          issuer: evidence.reference || null,
          credentialUrl: evidence.website || null,
        });
      }
      const result = await submitMyVerification();
      const status = mapVerificationStatusToUi(result?.status);
      setMe((prev) => (prev ? { ...prev, verificationStatus: status } : prev));
      return { verificationStatus: status };
    },
    onUpdateLead: async (id, patch) => {
      const apiStatus = mapLeadStatusToApi(patch.status);
      const updated = await updateMyLeadStatus(id, apiStatus);
      const mapped = mapLeadToUi(updated);
      setLeads((rows) => rows.map((row) => (row.id === id ? mapped : row)));
      return mapped;
    },
    onEnquiry: async (professionalId, enquiry) => {
      await submitProfileInquiry({
        professionalId,
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone || undefined,
        message: composeEnquiryMessage(enquiry),
      });
    },
    onCheckout: async ({ planKey }) => {
      const result = await checkoutPlan(planKey);
      await loadDashboard();
      return { status: 'success', ...result };
    },
  }), [handleNavigate, loadDashboard, navigation]);

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackTitle}>Professionals</Text>
        <Text style={styles.fallbackBody}>The professional directory is available on the web app.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#626b50" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackTitle}>Something went wrong</Text>
        <Text style={styles.fallbackBody}>{error}</Text>
        <Text style={styles.retry} onPress={bootstrap}>Retry</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ProfessionalSegment
        initialScreen={initialScreen === 'success' ? 'dashboard' : initialScreen}
        initialProfessionals={professionals}
        initialProfessional={me}
        initialSelectedProfessional={selectedProfessional}
        initialLeads={leads}
        plans={plans}
        {...callbacks}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#faf9f6', overflow: 'scroll' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#faf9f6', minHeight: 400 },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#faf9f6' },
  fallbackTitle: { fontSize: 22, fontWeight: '600', color: '#282a24', marginBottom: 10 },
  fallbackBody: { fontSize: 14, color: '#7c7e74', textAlign: 'center', maxWidth: 420, lineHeight: 22 },
  retry: { marginTop: 18, fontSize: 13, fontWeight: '700', color: '#626b50', textDecorationLine: 'underline' },
});
