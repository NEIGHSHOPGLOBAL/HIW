import React, { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, StyleSheet, Linking, useWindowDimensions, ActivityIndicator, Platform } from 'react-native';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { COLORS, TYPE, SPACE, RADIUS, SHADOW, MAX_WIDTH, formatINR } from '../theme/theme';
import PlaygroundModal from '../components/AIDesignStudio/PlaygroundModal';
import PaletteDots from '../components/AIDesignStudio/PaletteDots';
import { getDesign } from '../services/aiDesignStudioApi';
import { resolveApiUrl } from '../utils/resolveApiUrl';

const API_URL = resolveApiUrl();
/** Clears the fixed web header so page content never sits underneath it. */
const HEADER_CLEAR = Platform.OS === 'web' ? 108 : SPACE.xl;

function canVisitProduct(item) {
  if (!item?.matched) return false;
  if (item.affiliateUrl || item.productUrl) return true;
  return item.source === 'furniture_product' && Boolean(item.productId);
}

function ShoppingListItem({ item, jobId, style }) {
  const matched = Boolean(item.matched);
  const shoppable = canVisitProduct(item);

  const visit = () => {
    if (!shoppable) return;
    if (item.source === 'furniture_product' && item.productId) {
      Linking.openURL(`${API_URL}/products/${item.productId}/visit${jobId ? `?designJobId=${jobId}` : ''}`);
      return;
    }
    const destination = item.affiliateUrl || item.productUrl;
    if (destination) Linking.openURL(destination);
  };

  return (
    <View style={[styles.productCard, style]}>
      <View style={styles.productImageWrap}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.productImage} resizeMode="cover" />
        ) : (
          <View style={styles.productImageFallback}>
            <Text style={styles.productImagePlaceholder}>🛋️</Text>
          </View>
        )}
        <View style={[styles.statusChip, matched ? styles.statusChipMatched : styles.statusChipMuted]}>
          <Text style={[styles.statusChipText, matched && styles.statusChipTextMatched]}>
            {item.similarityLabel || (matched ? 'Matched' : 'Not in catalog yet')}
          </Text>
        </View>
      </View>

      <View style={styles.productBody}>
        {!!item.category && (
          <Text style={styles.productCategory} numberOfLines={1}>{String(item.category).toUpperCase()}</Text>
        )}
        <Text style={styles.productName} numberOfLines={2}>{item.itemName}</Text>
        {item.merchant ? (
          <Text style={styles.productMeta} numberOfLines={1}>{item.merchant}</Text>
        ) : item.material ? (
          <Text style={styles.productMeta} numberOfLines={1}>Material: {item.material}</Text>
        ) : null}
        {!!item.description && (
          <Text style={styles.productDesc} numberOfLines={3}>{item.description}</Text>
        )}

        <View style={styles.productFooter}>
          <Text style={styles.productPrice}>{formatINR(item.price ?? item.estimatedPriceINR)}</Text>
          {shoppable ? (
            <Pressable onPress={visit} hitSlop={8} style={styles.viewProductBtn}>
              <Text style={styles.viewProductLink}>View product →</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

function CostEstimateCard({ estimate }) {
  if (!estimate) return null;
  return (
    <View style={styles.costCard}>
      <Text style={[TYPE.bodySemibold, { color: COLORS.primary, marginBottom: 4 }]}>Estimated budget</Text>
      <View style={styles.costRow}>
        <Text style={[TYPE.small, styles.costLabel]}>Catalogue products ({estimate.catalogueItemCount})</Text>
        <Text style={[TYPE.small, styles.costValue]}>{formatINR(estimate.catalogueSubtotal)}</Text>
      </View>
      <View style={styles.costRow}>
        <Text style={[TYPE.small, styles.costLabel]}>AI-estimated items ({estimate.aiEstimatedItemCount})</Text>
        <Text style={[TYPE.small, styles.costValue]}>{formatINR(estimate.aiEstimatedSubtotal)}</Text>
      </View>
      <View style={[styles.costRow, styles.costTotalRow]}>
        <Text style={[TYPE.bodySemibold, { color: COLORS.primary }]}>Estimated total</Text>
        <Text style={[TYPE.bodySemibold, { color: COLORS.primary }]}>{formatINR(estimate.estimatedTotal)}</Text>
      </View>
      <Text style={[TYPE.caption, styles.costDisclaimer]}>{estimate.disclaimer}</Text>
    </View>
  );
}

function PageShell({ navigation, children, pad }) {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} solid />
      <View style={[styles.body, { paddingHorizontal: pad, paddingTop: HEADER_CLEAR }]}>
        {children}
      </View>
      <Footer />
    </ScrollView>
  );
}

export default function DesignDetailView({ navigation, route }) {
  const routeDesign = route?.params?.design || null;
  const designId = route?.params?.id || routeDesign?.id || null;
  const [jobId, setJobId] = useState(route?.params?.jobId || routeDesign?.jobId || null);
  const [design, setDesign] = useState(
    routeDesign && typeof routeDesign === 'object' && routeDesign.id ? routeDesign : null
  );
  const [loading, setLoading] = useState(Boolean(designId));
  const [loadError, setLoadError] = useState(null);
  const [playgroundOpen, setPlaygroundOpen] = useState(false);
  const [justRegenerated, setJustRegenerated] = useState(false);
  const { width } = useWindowDimensions();

  const mobile = width < 700;
  const tablet = width >= 700 && width < 1020;
  const pad = mobile ? SPACE.lg : SPACE.xl;
  const columns = mobile ? 1 : tablet ? 2 : 3;
  const gap = mobile ? SPACE.md : SPACE.lg;
  const cardBasis = columns === 1 ? '100%' : columns === 2 ? '48%' : '31%';

  useEffect(() => {
    if (!designId) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    getDesign(designId)
      .then((saved) => {
        if (cancelled || !saved) return;
        setDesign((prev) => ({
          ...(prev || {}),
          ...saved,
          shoppingList: saved.shoppingList || [],
          productReferences: saved.productReferences || [],
          costEstimate: saved.costEstimate || null,
        }));
        if (saved.jobId) setJobId(saved.jobId);
      })
      .catch(() => {
        if (cancelled) return;
        // Keep any route-passed design visible if the refetch fails (e.g. session mismatch).
        setDesign((prev) => {
          if (prev) return prev;
          setLoadError('This design could not be loaded.');
          return null;
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [designId]);

  const handleRegenerated = (newDesign) => {
    if (newDesign) {
      setDesign(newDesign);
      setJustRegenerated(true);
    }
  };

  if (loading && !design) {
    return (
      <PageShell navigation={navigation} pad={pad}>
        <View style={styles.stateWrap}>
          <ActivityIndicator color={COLORS.accent2} />
          <Text style={[TYPE.body, styles.stateBody]}>Loading your saved design…</Text>
        </View>
      </PageShell>
    );
  }

  if (!design || loadError) {
    return (
      <PageShell navigation={navigation} pad={pad}>
        <View style={styles.stateWrap}>
          <Text style={[TYPE.displaySm, styles.stateTitle]}>Design not found</Text>
          <Text style={[TYPE.body, styles.stateBody]}>
            {loadError || "This design couldn't be loaded."}
          </Text>
          <Pressable style={styles.primaryCta} onPress={() => navigation?.navigate?.('MyDesigns')}>
            <Text style={styles.primaryCtaText}>Back to My Designs</Text>
          </Pressable>
        </View>
      </PageShell>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} solid />
      <View style={[styles.body, { paddingHorizontal: pad, paddingTop: HEADER_CLEAR }]}>
        {justRegenerated ? (
          <View style={styles.regenBanner}>
            <Text style={[TYPE.small, styles.regenBannerText]}>
              Showing a freshly regenerated variation from the Playground. Your original design is still saved in the results grid.
            </Text>
          </View>
        ) : null}

        <Image
          source={{ uri: design.imageUrl }}
          style={[styles.hero, mobile && styles.heroMobile]}
          resizeMode="cover"
        />

        <View style={[styles.headerRow, mobile && styles.headerRowMobile]}>
          <View style={styles.headerTextCol}>
            {design.badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{design.badge}</Text>
              </View>
            ) : null}
            <Text style={[TYPE.displayMd, styles.title, mobile && styles.titleMobile]}>{design.title}</Text>
            {design.description ? (
              <Text style={[TYPE.body, styles.description]}>{design.description}</Text>
            ) : null}
            <PaletteDots colors={design.colors} size={mobile ? 16 : 20} />
          </View>

          <View style={[styles.headerActions, mobile && styles.headerActionsMobile]}>
            <Pressable
              style={[styles.playgroundBtn, mobile && styles.actionBtnFull]}
              onPress={() => setPlaygroundOpen(true)}
            >
              <Text style={styles.playgroundBtnText}>Open Playground</Text>
            </Pressable>
            <Pressable style={[styles.disabledBtn, mobile && styles.actionBtnFull]} disabled>
              <Text style={styles.disabledBtnText}>Connect with a Designer</Text>
              <Text style={styles.disabledBtnTag}>Coming soon</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.shopSection}>
          <Text style={[TYPE.displaySm, styles.sectionTitle]}>Shop the Look</Text>
          <Text style={[TYPE.small, styles.sectionSubtitle]}>
            {(design.shoppingList || []).some((i) => i.matched)
              ? 'Items below are matched against our product catalogue where possible — "Not in catalog yet" items are AI-suggested only.'
              : 'Every item below is AI-suggested and not yet matched to a catalog product.'}
          </Text>

          {(design.shoppingList || []).length === 0 ? (
            <Text style={[TYPE.body, styles.emptyListText]}>No shopping list items for this design.</Text>
          ) : (
            <View style={[styles.productGrid, { gap }]}>
              {design.shoppingList.map((item, i) => (
                <ShoppingListItem
                  key={`${item.itemName}-${i}`}
                  item={item}
                  jobId={jobId}
                  style={{ flexGrow: 1, flexBasis: cardBasis, maxWidth: columns === 1 ? '100%' : undefined, minWidth: columns === 1 ? '100%' : 220 }}
                />
              ))}
            </View>
          )}

          <CostEstimateCard estimate={design.costEstimate} />
        </View>
      </View>
      <Footer />

      <PlaygroundModal
        visible={playgroundOpen}
        design={design}
        jobId={jobId}
        onClose={() => setPlaygroundOpen(false)}
        onRegenerated={handleRegenerated}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  body: {
    maxWidth: MAX_WIDTH,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: SPACE.xxl,
  },

  stateWrap: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingVertical: SPACE.xxl,
    gap: SPACE.md,
    minHeight: 280,
  },
  stateTitle: { color: COLORS.primary },
  stateBody: { color: COLORS.inkMuted, maxWidth: 420 },

  regenBanner: {
    backgroundColor: 'rgba(46,125,91,0.1)',
    borderRadius: RADIUS.input,
    padding: SPACE.md,
    marginBottom: SPACE.lg,
  },
  regenBannerText: { color: COLORS.success },

  hero: {
    width: '100%',
    height: 420,
    borderRadius: RADIUS.image,
    backgroundColor: COLORS.surfaceBorder,
    marginBottom: SPACE.xl,
  },
  heroMobile: { height: 220, borderRadius: 16, marginBottom: SPACE.lg },

  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACE.xl,
    marginBottom: SPACE.xxl,
  },
  headerRowMobile: { flexDirection: 'column', gap: SPACE.lg, marginBottom: SPACE.xl },
  headerTextCol: { flex: 1, minWidth: 0, gap: SPACE.sm },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingHorizontal: SPACE.md,
    paddingVertical: 4,
    marginBottom: SPACE.xs,
  },
  badgeText: { ...TYPE.caption, color: COLORS.surface, fontWeight: '600' },
  title: { color: COLORS.primary },
  titleMobile: { fontSize: 26, lineHeight: 34 },
  description: { color: COLORS.inkMuted, marginBottom: SPACE.xs },

  headerActions: { gap: SPACE.sm, alignItems: 'stretch', width: 240, flexShrink: 0 },
  headerActionsMobile: { width: '100%' },
  playgroundBtn: {
    backgroundColor: COLORS.accent2,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.lg,
    borderRadius: 999,
    alignItems: 'center',
  },
  playgroundBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
  disabledBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.lg,
    borderRadius: 999,
    opacity: 0.6,
    alignItems: 'center',
  },
  disabledBtnText: { ...TYPE.bodySemibold, color: COLORS.inkMuted },
  disabledBtnTag: { ...TYPE.caption, color: COLORS.inkMuted, marginTop: 2 },
  actionBtnFull: { width: '100%' },

  shopSection: { marginTop: SPACE.xl, width: '100%' },
  sectionTitle: { color: COLORS.primary, marginBottom: SPACE.xs },
  sectionSubtitle: { color: COLORS.inkMuted, marginBottom: SPACE.xl, maxWidth: 640 },
  emptyListText: { color: COLORS.inkMuted },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  productCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    overflow: 'hidden',
    ...SHADOW.card,
  },
  productImageWrap: {
    width: '100%',
    aspectRatio: 1.15,
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  productImage: { width: '100%', height: '100%' },
  productImageFallback: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1EBE2',
  },
  productImagePlaceholder: { fontSize: 36 },
  statusChip: {
    position: 'absolute',
    left: 10,
    top: 10,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    maxWidth: '86%',
  },
  statusChipMuted: { backgroundColor: 'rgba(255,255,255,0.92)', borderColor: COLORS.surfaceBorder },
  statusChipMatched: { backgroundColor: 'rgba(46,125,91,0.92)', borderColor: COLORS.success },
  statusChipText: { ...TYPE.caption, color: COLORS.inkMuted, fontWeight: '600' },
  statusChipTextMatched: { color: COLORS.surface },

  productBody: { padding: SPACE.lg, gap: 4, flexGrow: 1 },
  productCategory: {
    ...TYPE.caption,
    color: COLORS.accentDark,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  productName: { ...TYPE.bodySemibold, color: COLORS.primary, fontSize: 15, lineHeight: 21 },
  productMeta: { ...TYPE.small, color: COLORS.inkMuted },
  productDesc: { ...TYPE.small, color: COLORS.inkMuted, marginTop: 2 },
  productFooter: {
    marginTop: SPACE.md,
    paddingTop: SPACE.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACE.sm,
  },
  productPrice: { ...TYPE.bodySemibold, color: COLORS.ink },
  viewProductBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  viewProductLink: { ...TYPE.caption, color: COLORS.surface, fontWeight: '700' },

  costCard: {
    marginTop: SPACE.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACE.lg,
    ...SHADOW.card,
    maxWidth: 420,
    width: '100%',
  },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, gap: SPACE.md },
  costLabel: { color: COLORS.inkMuted, flexShrink: 1 },
  costValue: { color: COLORS.ink },
  costTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
    marginTop: 4,
    paddingTop: SPACE.sm,
  },
  costDisclaimer: { color: COLORS.inkMuted, marginTop: SPACE.sm },

  primaryCta: {
    backgroundColor: COLORS.accent2,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.lg,
    borderRadius: 999,
    marginTop: SPACE.md,
  },
  primaryCtaText: { ...TYPE.bodySemibold, color: COLORS.surface },
});
