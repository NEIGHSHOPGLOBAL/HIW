import React, { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, TextInput, StyleSheet } from 'react-native';
import Header from '../components/Header';
import { COLORS, TYPE, SPACE, RADIUS, MAX_WIDTH } from '../theme/theme';
import { ROOM_TYPES } from '../controllers/useAIDesignStudioController';
import WizardProgress from '../components/AIDesignStudio/WizardProgress';
import OptionCard from '../components/AIDesignStudio/OptionCard';

const ROOM_IMAGES = {
  living: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=82',
  bedroom: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=82',
  kitchen: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=82',
  office: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=700&q=82',
  bathroom: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=700&q=82',
  dining: 'https://images.unsplash.com/photo-1617104551722-3b2d51366400?auto=format&fit=crop&w=700&q=82',
  outdoor: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=82',
  other: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=700&q=82',
};

export default function AIDesignStudioStartView({ navigation, route }) {
  const params = route?.params || {};
  const { assetId, previewUrl } = params;
  const [roomType, setRoomType] = useState(params.roomType || null);
  const [roomTypeOther, setRoomTypeOther] = useState(params.roomTypeOther || '');

  const canProceed = roomType && (roomType !== 'other' || roomTypeOther.trim().length > 0);

  const handleNext = () => {
    if (!canProceed) return;
    navigation?.navigate?.('AIDesignStudioStyle', {
      ...params,
      roomType,
      roomTypeOther: roomType === 'other' ? roomTypeOther.trim() : undefined,
    });
  };

  if (!assetId) {
    return (
      <View style={styles.root}>
        <Header navigation={navigation} />
        <View style={styles.missingWrap}>
          <Text style={[TYPE.displaySm, styles.missingTitle]}>No photo found</Text>
          <Text style={[TYPE.body, styles.missingBody]}>
            Please start by uploading or choosing a sample room photo.
          </Text>
          <Pressable style={styles.primaryCta} onPress={() => navigation?.navigate?.('AIDesignStudio')}>
            <Text style={styles.primaryCtaText}>Back to AI Design Studio</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.rootContent}>
      <Header navigation={navigation} />
      <View style={styles.body}>
        <WizardProgress stage={1} />
        <Text style={[TYPE.caption, styles.stepLabel]}>STEP 1 OF 3</Text>
        <Text style={[TYPE.displayMd, styles.title]}>What room are we designing?</Text>

        <View style={styles.layout}>
          <View style={styles.previewCol}>
            {previewUrl ? (
              <Image source={{ uri: previewUrl }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <View style={[styles.previewImage, styles.previewPlaceholder]}>
                <Text style={styles.previewPlaceholderText}>No preview</Text>
              </View>
            )}
            <Pressable onPress={() => navigation?.navigate?.('AIDesignStudio')} style={styles.changePhotoLink}>
              <Text style={styles.changePhotoText}>Change photo</Text>
            </Pressable>
          </View>

          <View style={styles.gridCol}>
            <View style={styles.grid}>
              {ROOM_TYPES.map((rt) => (
                <OptionCard
                  key={rt.id}
                  label={rt.label}
                  image={ROOM_IMAGES[rt.id]}
                  icon={rt.icon}
                  selected={roomType === rt.id}
                  onPress={() => setRoomType(rt.id)}
                />
              ))}
            </View>

            {roomType === 'other' ? (
              <View style={styles.otherInputWrap}>
                <Text style={[TYPE.small, styles.otherLabel]}>Tell us the room type</Text>
                <TextInput
                  value={roomTypeOther}
                  onChangeText={setRoomTypeOther}
                  placeholder="e.g. Pooja Room, Balcony, Study Nook"
                  placeholderTextColor={COLORS.inkMuted}
                  style={styles.otherInput}
                />
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.footerRow}>
          <Pressable onPress={() => navigation?.navigate?.('AIDesignStudio')} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Back</Text>
          </Pressable>
          <Pressable
            onPress={handleNext}
            disabled={!canProceed}
            style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
          >
            <Text style={styles.nextBtnText}>Next: Style & Preferences</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  rootContent: { flexGrow: 1 },
  body: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xxl },
  stepLabel: { color: COLORS.accentDark, fontWeight: '700', letterSpacing: 1, marginBottom: SPACE.xs },
  title: { color: COLORS.primary, marginBottom: SPACE.xxl },

  layout: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xxl },
  previewCol: { flexBasis: 260, flexGrow: 1, minWidth: 220, maxWidth: 320 },
  previewImage: { width: '100%', height: 220, borderRadius: RADIUS.image, backgroundColor: COLORS.surfaceBorder },
  previewPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  previewPlaceholderText: { color: COLORS.inkMuted },
  changePhotoLink: { marginTop: SPACE.sm, alignSelf: 'flex-start' },
  changePhotoText: { ...TYPE.small, color: COLORS.accentDark, fontWeight: '600', textDecorationLine: 'underline' },

  gridCol: { flexBasis: 480, flexGrow: 2, minWidth: 280 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },

  otherInputWrap: { marginTop: SPACE.lg },
  otherLabel: { color: COLORS.inkMuted, marginBottom: SPACE.xs },
  otherInput: {
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    backgroundColor: COLORS.surface,
    color: COLORS.ink,
    ...TYPE.body,
  },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.xxxl },
  backBtn: { paddingHorizontal: SPACE.lg, paddingVertical: SPACE.sm + 2 },
  backBtnText: { ...TYPE.bodyMedium, color: COLORS.inkMuted },
  nextBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },

  missingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACE.xxxl, gap: SPACE.md },
  missingTitle: { color: COLORS.primary },
  missingBody: { color: COLORS.inkMuted, textAlign: 'center' },
  primaryCta: { backgroundColor: COLORS.accent2, paddingHorizontal: SPACE.xl, paddingVertical: SPACE.lg, borderRadius: 999, marginTop: SPACE.md },
  primaryCtaText: { ...TYPE.bodySemibold, color: COLORS.surface },
});
