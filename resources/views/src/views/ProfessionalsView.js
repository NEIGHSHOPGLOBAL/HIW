import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, ActivityIndicator, Image, useWindowDimensions, Platform } from 'react-native';
import Footer from '../components/Footer';
import ProfessionalHeader from '../components/ProfessionalHeader';
import { fetchProfessionalDirectory } from '../services/professionalApi';
import { PRO_COLORS as C, PRO_TYPE, professionalMediaUrl } from '../theme/professionalTheme';

const CATEGORIES = ['Interior designers', 'Architects', 'Contractors', 'Furniture brands', 'Materials'];
const SHOWCASE_IMAGES = [
  'showcase-living.jpg',
  'showcase-kitchen.webp',
  'showcase-bedroom.webp',
  'showcase-detail.webp',
  'showcase-office.webp',
  'showcase-wide.webp',
  'showcase-explore.webp',
  'showcase-firms.webp',
];
const imageFor = (professional) => professionalMediaUrl(professional.profileImageUrl || `/uploads/professionals/${SHOWCASE_IMAGES[(Number(professional.id) || 0) % SHOWCASE_IMAGES.length]}`);

export default function ProfessionalsView({ navigation }) {
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('');
  const { width } = useWindowDimensions();
  const mobile = width < 700;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchProfessionalDirectory({ city }).then((data) => !cancelled && setProfessionals(data || [])).catch(() => !cancelled && setProfessionals([])).finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [city]);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <ProfessionalHeader navigation={navigation} />
      <View style={[styles.hero, mobile && styles.heroMobile]}>
        <View style={styles.heroGlow} />
        {!mobile && <View pointerEvents="none" style={styles.floatingLayer}>{[
          ['showcase-living.jpg', 'topLeft'],
          ['showcase-kitchen.webp', 'topRight'],
          ['showcase-bedroom.webp', 'midLeft'],
          ['showcase-detail.webp', 'midRight'],
          ['showcase-office.webp', 'bottomLeft'],
          ['showcase-wide.webp', 'bottomRight'],
        ].map(([file, pos]) => <View key={file} style={[styles.floatCard, styles[pos]]}><Image source={{ uri: professionalMediaUrl(`/uploads/professionals/${file}`) }} style={styles.floatImage} /></View>)}</View>}
        <View style={styles.heroInner}>
          <Text style={styles.eyebrow}>DESIGN • BUILD • DISCOVER</Text>
          <Text style={[styles.title, mobile && styles.titleMobile]}>Find <Text style={styles.titleAccent}>brands, products</Text> and{'\n'}<Text style={styles.titleAccent}>design professionals</Text> across India</Text>
          <Text style={styles.copy}>Home Interiors World is one search for the whole design and build industry. Explore verified designers, architects and execution teams for your next project.</Text>
          <View style={styles.search}>
            <TextInput value={city} onChangeText={setCity} placeholder="Interior designer for a 3BHK in Bengaluru" placeholderTextColor="rgba(255,255,255,0.48)" style={styles.searchInput} />
            <Pressable style={styles.searchButton}><Text style={styles.searchButtonText}>Search</Text></Pressable>
          </View>
          <View style={styles.quickRow}>{CATEGORIES.map((x) => <Pressable key={x} style={styles.quick}><Text style={styles.quickText}>{x}</Text></Pressable>)}</View>
        </View>
      </View>
      <View style={styles.discovery}>
        <View style={styles.sectionHead}><View><Text style={styles.sectionKicker}>CURATED</Text><Text style={styles.sectionTitle}>Handpicked featured partners</Text></View><Pressable><Text style={styles.seeAll}>See all ↗</Text></Pressable></View>
        {loading ? <ActivityIndicator color={C.orange} /> : <View style={[styles.grid, mobile && styles.gridMobile]}>{professionals.map((p) => <Pressable key={p.id} onPress={() => navigation?.navigate?.('ProfessionalProfile', { id: p.id })} style={styles.card}>
          <View style={styles.cardImageWrap}><Image source={{ uri: imageFor(p) }} style={styles.cardImage} /><View style={styles.badge}><Text style={styles.badgeText}>Top Rated</Text></View></View>
          <View style={styles.cardText}><Text style={styles.cardName}>{p.companyName || p.name}</Text><Text style={styles.cardCity}>{p.city}</Text><Text style={styles.cardAction}>Ask {p.companyName || p.name} ↗</Text></View>
        </Pressable>)}</View>}
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#141417' },
  content: { flexGrow: 1, backgroundColor: '#141417' },
  hero: { minHeight: 650, backgroundColor: '#141417', justifyContent: 'center', paddingHorizontal: 24, position: 'relative', overflow: 'hidden', ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(180deg, #141417 0%, #101831 48%, #173DA4 100%)' } : {}) },
  heroMobile: { minHeight: 700, paddingHorizontal: 16 },
  heroGlow: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '48%', backgroundColor: '#173DA4', opacity: 0.8 },
  floatingLayer: { ...StyleSheet.absoluteFillObject, maxWidth: 1900, width: '100%', marginHorizontal: 'auto' },
  floatCard: { position: 'absolute', width: 118, height: 118, borderRadius: 16, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: '#242429', transform: [{ rotate: '-4deg' }] },
  floatImage: { width: '100%', height: '100%' },
  topLeft: { left: '5%', top: 12, transform: [{ rotate: '-5deg' }] },
  topRight: { right: '5%', top: 28, transform: [{ rotate: '5deg' }] },
  midLeft: { left: '1%', top: 320, width: 150, height: 150, transform: [{ rotate: '-2deg' }] },
  midRight: { right: '0%', top: 270, width: 180, height: 180, transform: [{ rotate: '2deg' }] },
  bottomLeft: { left: '8%', bottom: 24, width: 104, height: 104, transform: [{ rotate: '-7deg' }] },
  bottomRight: { right: '7%', bottom: 20, width: 88, height: 88, transform: [{ rotate: '5deg' }] },
  heroInner: { width: '100%', maxWidth: 1120, marginHorizontal: 'auto', alignItems: 'center', zIndex: 1 },
  eyebrow: { ...PRO_TYPE.body, color: C.orange, fontSize: 11, letterSpacing: 1.8, fontWeight: '700', marginBottom: 22 },
  title: { ...PRO_TYPE.display, color: '#F5F5F5', fontSize: 48, lineHeight: 60, textAlign: 'center', letterSpacing: -1 },
  titleAccent: { color: '#5B8DFF' },
  titleMobile: { fontSize: 32, lineHeight: 42 },
  copy: { ...PRO_TYPE.body, color: 'rgba(255,255,255,0.64)', fontSize: 15, lineHeight: 25, textAlign: 'center', maxWidth: 650, marginTop: 22 },
  search: { marginTop: 40, width: '100%', maxWidth: 760, height: 66, borderRadius: 34, backgroundColor: '#242429', borderWidth: 1, borderColor: '#35353B', flexDirection: 'row', alignItems: 'center', paddingLeft: 24, paddingRight: 8 },
  searchInput: { flex: 1, color: '#FFFFFF', fontFamily: 'Poppins, Arial, sans-serif', fontSize: 14, outlineStyle: 'none' },
  searchButton: { backgroundColor: C.orange, height: 50, borderRadius: 26, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center' },
  searchButtonText: { ...PRO_TYPE.body, color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9, marginTop: 26 },
  quick: { borderWidth: 1, borderColor: '#34343B', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 13 },
  quickText: { ...PRO_TYPE.body, color: 'rgba(255,255,255,0.62)', fontSize: 11 },
  discovery: { backgroundColor: '#0F0F11', paddingVertical: 48, paddingHorizontal: 24, minHeight: 420 },
  sectionHead: { width: '100%', maxWidth: 1120, marginHorizontal: 'auto', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  sectionKicker: { ...PRO_TYPE.body, color: C.orange, fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  sectionTitle: { ...PRO_TYPE.display, color: '#FFFFFF', fontSize: 25, marginTop: 6 },
  seeAll: { ...PRO_TYPE.body, color: '#9DBAFF', fontSize: 12 },
  grid: { width: '100%', maxWidth: 1120, marginHorizontal: 'auto', flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  gridMobile: { gap: 12 },
  card: { width: 210, backgroundColor: '#1A1A1F', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#2B2B32' },
  cardImageWrap: { height: 150, position: 'relative', backgroundColor: '#27272D' },
  cardImage: { width: '100%', height: '100%' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.navy },
  fallbackText: { ...PRO_TYPE.display, color: '#FFFFFF', fontSize: 42 },
  badge: { position: 'absolute', top: 10, left: 10, backgroundColor: C.orange, borderRadius: 4, paddingVertical: 4, paddingHorizontal: 7 },
  badgeText: { ...PRO_TYPE.body, color: '#FFFFFF', fontSize: 9, fontWeight: '700' },
  cardText: { padding: 13 },
  cardName: { ...PRO_TYPE.body, color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  cardCity: { ...PRO_TYPE.body, color: '#92929B', fontSize: 11, marginTop: 3 },
  cardAction: { ...PRO_TYPE.body, color: '#9DBAFF', fontSize: 11, marginTop: 15 },
});
