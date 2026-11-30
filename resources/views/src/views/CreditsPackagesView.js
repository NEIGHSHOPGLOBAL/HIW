import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MockCheckoutModal from '../components/Credits/MockCheckoutModal';
import { SITE_COLORS, SITE_FONTS } from '../theme/siteTheme';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { fetchPackages, startCheckout } from '../services/creditsApi';

export default function CreditsPackagesView({ navigation }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    fetchPackages()
      .then(setPackages)
      .catch(() => setError('Could not load credit packages.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const buy = async (pkg) => {
    setError(null);
    try {
      const newOrder = await startCheckout(pkg.id);
      setOrder(newOrder);
      setCheckoutVisible(true);
    } catch (err) {
      setError('Could not start checkout. Please try again.');
    }
  };

  const handleSettled = (result) => {
    if (result.status === 'success') load();
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <Text style={styles.eyebrow}>Credits</Text>
        <Text style={styles.title}>Add more design credits.</Text>
        <Text style={styles.subtitle}>Each AI generation uses 4 credits for 4 concepts. Top up anytime — no subscription required.</Text>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={SITE_COLORS.brown} />
          </View>
        ) : packages.length === 0 ? (
          <Text style={styles.emptyText}>No credit packages are available right now.</Text>
        ) : (
          <View style={styles.grid}>
            {packages.map((pkg) => (
              <View key={pkg.id} style={[styles.card, pkg.isRecommended && styles.cardRecommended]}>
                {pkg.isRecommended && <Text style={styles.recommendedBadge}>Most Popular</Text>}
                <Text style={styles.cardName}>{pkg.name}</Text>
                <Text style={styles.credits}>{pkg.credits + pkg.bonusCredits} credits</Text>
                {pkg.bonusCredits > 0 && <Text style={styles.bonus}>Includes {pkg.bonusCredits} bonus credits</Text>}
                <View style={styles.priceRow}>
                  <Text style={styles.price}>₹{pkg.priceInr.toLocaleString('en-IN')}</Text>
                  {pkg.originalPriceInr ? <Text style={styles.originalPrice}>₹{pkg.originalPriceInr.toLocaleString('en-IN')}</Text> : null}
                </View>
                <Text style={styles.perCredit}>₹{pkg.pricePerCredit} / credit</Text>
                {pkg.description ? <Text style={styles.description}>{pkg.description}</Text> : null}
                <Pressable style={styles.buyBtn} onPress={() => buy(pkg)}>
                  <Text style={styles.buyBtnText}>Purchase</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
      <Footer />

      <MockCheckoutModal
        visible={checkoutVisible}
        order={order}
        onClose={() => setCheckoutVisible(false)}
        onSettled={handleSettled}
      />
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
  errorText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginBottom: SPACE.lg },
  loadingWrap: { paddingVertical: SPACE.xxxl, alignItems: 'center' },
  emptyText: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xl },
  card: { flexBasis: 260, flexGrow: 1, minWidth: 220, backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xl },
  cardRecommended: { borderColor: SITE_COLORS.brown, borderWidth: 2 },
  recommendedBadge: { fontFamily: SITE_FONTS.body, fontSize: 9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: SITE_COLORS.brown, marginBottom: SPACE.sm },
  cardName: { fontFamily: SITE_FONTS.body, fontSize: 12, fontWeight: '700', color: SITE_COLORS.ink, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACE.sm },
  credits: { fontFamily: SITE_FONTS.display, fontSize: 28, color: SITE_COLORS.ink, marginBottom: SPACE.xs },
  bonus: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.success, marginBottom: SPACE.sm },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: SPACE.sm, marginTop: SPACE.sm },
  price: { fontFamily: SITE_FONTS.display, fontSize: 22, color: SITE_COLORS.brown },
  originalPrice: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.muted, textDecorationLine: 'line-through' },
  perCredit: { fontFamily: SITE_FONTS.body, fontSize: 10, color: SITE_COLORS.muted, marginTop: SPACE.xs, marginBottom: SPACE.md },
  description: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted, lineHeight: 17, marginBottom: SPACE.lg },
  buyBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 12, alignItems: 'center', marginTop: SPACE.sm },
  buyBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },
});
