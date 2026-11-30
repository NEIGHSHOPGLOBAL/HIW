import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, useWindowDimensions } from 'react-native';
import { Coins, User as UserIcon } from 'lucide-react';
import { SPACE, MAX_WIDTH } from '../theme/theme';
import { isLoggedIn, getUserInfo } from '../services/authApi';

/** lucide-react renders <svg> which RN-native can't host — web only, emoji fallback elsewhere. */
function Icon({ as: As, fallback, size = 14, color = '#665747' }) {
  if (Platform.OS !== 'web') return <Text style={{ fontSize: size }}>{fallback}</Text>;
  return <As size={size} color={color} strokeWidth={2} />;
}

const NAV_LINKS = [
  { label: 'AI Design Studio', screen: 'AIDesignStudio' },
  { label: 'Calculator', screen: 'Calculator' },
  { label: 'Professionals', screen: 'Professionals' },
  { label: 'Quick Estimate', screen: 'QuickEstimate' },
];

const NAV_BREAKPOINT = 860;
const BRAND_TEXT_BREAKPOINT = 480;
const WEB_EASE = Platform.OS === 'web'
  ? { transitionProperty: 'transform, background-color, border-color, color, opacity, padding, box-shadow', transitionDuration: '0.3s', transitionTimingFunction: 'ease' }
  : {};

function NavItem({ label, active, onPress }) {
  const [hovered, setHovered] = useState(false);
  const show = hovered || active;
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={styles.navItem}
    >
      <Text style={[styles.navLabel, show && styles.navLabelHover]}>{label}</Text>
      <View style={[styles.navUnderline, show && styles.navUnderlineShow]} />
    </Pressable>
  );
}

export default function Header({ navigation, scrollY, solid = false }) {
  const [ctaHovered, setCtaHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(Boolean(solid));
  const { width } = useWindowDimensions();
  const showNav = width >= NAV_BREAKPOINT;
  const showBrandText = width >= BRAND_TEXT_BREAKPOINT;
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [cachedBalance, setCachedBalance] = useState(getUserInfo()?.creditBalance ?? null);

  useEffect(() => {
    if (solid) {
      setScrolled(true);
      return undefined;
    }
    if (!scrollY?.addListener) return undefined;
    const id = scrollY.addListener(({ value }) => setScrolled(value > 35));
    return () => scrollY.removeListener(id);
  }, [scrollY, solid]);

  useEffect(() => {
    const unsubscribe = navigation?.addListener?.('focus', () => {
      setLoggedIn(isLoggedIn());
      setCachedBalance(getUserInfo()?.creditBalance ?? null);
    });
    return unsubscribe;
  }, [navigation]);

  const go = (screen) => {
    if (navigation?.navigate) navigation.navigate(screen);
  };

  return (
    <View style={[styles.bar, scrolled && styles.barScrolled, menuOpen && styles.barOpen]}>
      <View style={[styles.inner, scrolled && styles.innerScrolled]}>
        <Pressable onPress={() => go('Home')} style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>H</Text></View>
          {showBrandText && (
            <Text style={styles.brandText} numberOfLines={1}>
              Home Interiors World
            </Text>
          )}
        </Pressable>

        {showNav && (
          <View style={styles.nav}>
            <NavItem label="Home" onPress={() => go('Home')} />
            {NAV_LINKS.map((link) => (
              <NavItem key={link.screen} label={link.label} onPress={() => go(link.screen)} />
            ))}
          </View>
        )}

        {showNav && (
          loggedIn ? (
            <View style={styles.accountGroup}>
              {cachedBalance !== null && (
                <View style={styles.creditPill}>
                  <Icon as={Coins} fallback="🪙" size={14} color="#665747" />
                  <Text style={styles.accountBalance}>{cachedBalance} credits</Text>
                </View>
              )}
              <Pressable
                onPress={() => go('Profile')}
                style={styles.profileIconBtn}
                accessibilityRole="button"
                accessibilityLabel="Profile"
              >
                <Icon as={UserIcon} fallback="👤" size={16} color="#252521" />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => go('AuthLogin')}
              style={styles.profileIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Log in"
            >
              <Icon as={UserIcon} fallback="👤" size={16} color="#252521" />
            </Pressable>
          )
        )}

        <Pressable
          onPress={() => go('AIDesignStudioStart')}
          onHoverIn={() => setCtaHovered(true)}
          onHoverOut={() => setCtaHovered(false)}
          style={({ pressed }) => [
            styles.cta,
            !showNav && styles.hidden,
            ctaHovered && styles.ctaHover,
            pressed && styles.ctaPressed,
          ]}
        >
          <Text style={styles.ctaText} numberOfLines={1}>Start Designing</Text>
          <Text style={styles.ctaArrow}>↗</Text>
        </Pressable>
        {!showNav && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            onPress={() => setMenuOpen(!menuOpen)}
            style={styles.menuButton}
          >
            <Text style={styles.menuIcon}>{menuOpen ? '×' : '☰'}</Text>
          </Pressable>
        )}
      </View>
      {menuOpen && (
        <View style={styles.mobileMenu}>
          {NAV_LINKS.map((link) => (
            <Pressable
              key={link.screen}
              onPress={() => {
                setMenuOpen(false);
                go(link.screen);
              }}
              style={styles.mobileItem}
            >
              <Text style={styles.mobileLabel}>{link.label}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              go(loggedIn ? 'Profile' : 'AuthLogin');
            }}
            style={styles.mobileItem}
          >
            <View style={styles.mobileAccountRow}>
              <Icon as={UserIcon} fallback="👤" size={16} color="#252521" />
              <Text style={styles.mobileLabel}>{loggedIn ? 'Profile' : 'Log in'}</Text>
              {loggedIn && cachedBalance !== null && (
                <View style={styles.mobileCreditPill}>
                  <Icon as={Coins} fallback="🪙" size={12} color="#665747" />
                  <Text style={styles.accountBalance}>{cachedBalance}</Text>
                </View>
              )}
            </View>
          </Pressable>
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              go('AIDesignStudioStart');
            }}
            style={styles.mobileCta}
          >
            <Text style={styles.ctaText}>Start Designing</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: 'transparent',
    ...WEB_EASE,
    ...(Platform.OS === 'web' ? { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50 } : {}),
  },
  barScrolled: {
    backgroundColor: 'rgba(245,241,234,0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(37,37,33,0.13)',
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(16px)' } : {}),
  },
  barOpen: {
    backgroundColor: '#F5F1EA',
  },
  inner: {
    maxWidth: MAX_WIDTH,
    width: '100%',
    marginHorizontal: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.xl,
    paddingVertical: 20,
    gap: SPACE.md,
    ...WEB_EASE,
  },
  innerScrolled: {
    paddingVertical: 11,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, textDecorationLine: 'none' },
  brandMark: {
    width: 29,
    height: 29,
    borderWidth: 1,
    borderColor: '#665747',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  brandMarkText: { fontFamily: 'Playfair Display', fontSize: 20, color: '#665747', transform: [{ rotate: '-45deg' }] },
  brandText: { color: '#252521', fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', textDecorationLine: 'none', textDecorationColor: 'transparent' },
  nav: { flexDirection: 'row', gap: 30, flexShrink: 0 },
  navItem: { paddingVertical: SPACE.xs, position: 'relative' },
  navLabel: { color: '#4D4942', fontSize: 11, fontWeight: '600', ...WEB_EASE },
  navLabelHover: { color: '#665747' },
  navUnderline: {
    height: 1,
    width: '0%',
    backgroundColor: '#665747',
    marginTop: 7,
    alignSelf: 'flex-start',
    ...WEB_EASE,
  },
  navUnderlineShow: { width: '100%' },
  cta: {
    backgroundColor: '#252521',
    borderWidth: 1,
    borderColor: '#252521',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...WEB_EASE,
  },
  ctaHover: {
    backgroundColor: '#665747',
    borderColor: '#665747',
    transform: [{ translateY: -2 }],
  },
  ctaPressed: { opacity: 0.72 },
  accountGroup: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  creditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(37,37,33,0.13)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 3,
  },
  accountBalance: { color: '#665747', fontSize: 11, fontWeight: '700' },
  profileIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#665747',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: '#FFF', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  ctaArrow: { color: '#FFF', fontSize: 13, lineHeight: 13 },
  hidden: { display: 'none' },
  menuButton: { padding: 8 },
  menuIcon: { color: '#252521', fontSize: 24, lineHeight: 26 },
  mobileMenu: { backgroundColor: '#F5F1EA', borderTopWidth: 1, borderTopColor: 'rgba(37,37,33,0.13)', padding: SPACE.xl },
  mobileItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(37,37,33,0.13)' },
  mobileAccountRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mobileCreditPill: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  mobileLabel: { color: '#252521', fontSize: 15, fontWeight: '600' },
  mobileCta: { backgroundColor: '#252521', alignItems: 'center', paddingVertical: 14, marginTop: SPACE.lg, borderRadius: 3 },
});
