import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, useWindowDimensions } from 'react-native';
import { PRO_COLORS as C, PRO_TYPE } from '../theme/professionalTheme';

export default function ProfessionalHeader({ navigation }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { width } = useWindowDimensions();
  const desktop = width >= 820;
  const go = (screen) => navigation?.navigate?.(screen);

  return (
    <View style={styles.shell}>
      <View style={styles.bar}>
        <Pressable onPress={() => go('Home')} style={styles.logo}>
          <Text style={styles.logoMark}>HI</Text>
          <Text style={styles.logoText}>Home Interiors World</Text>
        </Pressable>
        {desktop ? (
          <View style={styles.links}>
            <Pressable onPress={() => go('AIDesignStudio')}><Text style={styles.link}>AI Design Studio</Text></Pressable>
            <Pressable onPress={() => go('Calculator')}><Text style={styles.link}>Calculator</Text></Pressable>
            <Pressable onPress={() => go('Professionals')}><Text style={[styles.link, styles.active]}>Professionals</Text></Pressable>
            <Pressable onPress={() => go('QuickEstimate')}><Text style={styles.link}>Quick Estimate</Text></Pressable>
          </View>
        ) : (
          <Pressable onPress={() => setMenuOpen((v) => !v)}><Text style={styles.menu}>{menuOpen ? '×' : '☰'}</Text></Pressable>
        )}
        {desktop && <Pressable onPress={() => go('AIDesignStudioStart')} style={styles.signup}><Text style={styles.signupText}>Start Designing</Text></Pressable>}
      </View>
      {!desktop && menuOpen && <View style={styles.mobileMenu}>
        <Pressable onPress={() => go('AIDesignStudio')}><Text style={styles.mobileLink}>AI Design Studio</Text></Pressable>
        <Pressable onPress={() => go('Calculator')}><Text style={styles.mobileLink}>Calculator</Text></Pressable>
        <Pressable onPress={() => go('Professionals')}><Text style={styles.mobileLink}>Professionals</Text></Pressable>
        <Pressable onPress={() => go('QuickEstimate')}><Text style={styles.mobileLink}>Quick Estimate</Text></Pressable>
        <Pressable onPress={() => go('AIDesignStudioStart')} style={styles.mobileCta}><Text style={styles.signupText}>Start Designing</Text></Pressable>
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { backgroundColor: C.navy, zIndex: 10, ...(Platform.OS === 'web' ? { position: 'sticky', top: 0 } : {}) },
  bar: { height: 66, maxWidth: 1320, width: '100%', marginHorizontal: 'auto', paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
  logoMark: { ...PRO_TYPE.display, color: '#FFFFFF', backgroundColor: C.orange, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2, fontSize: 15 },
  logoText: { ...PRO_TYPE.body, color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 28, marginLeft: 26 },
  link: { ...PRO_TYPE.body, color: 'rgba(255,255,255,0.68)', fontSize: 12 },
  active: { color: '#FFFFFF' },
  signup: { backgroundColor: C.orange, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 16 },
  signupText: { ...PRO_TYPE.body, color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  menu: { color: '#FFFFFF', fontSize: 26 },
  mobileMenu: { padding: 18, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', gap: 16 },
  mobileLink: { ...PRO_TYPE.body, color: '#FFFFFF', fontSize: 14 },
  mobileCta: { backgroundColor: C.orange, borderRadius: 6, paddingVertical: 12, alignItems: 'center' },
});
