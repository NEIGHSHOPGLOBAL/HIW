import React, { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import AIDesignStudioFlow from '../components/AIDesignStudio/AIDesignStudioFlow';
import GenerationConfirmModal from '../components/AIDesignStudio/GenerationConfirmModal';
import { uploadAsset, createDesignJob } from '../services/aiDesignStudioApi';
import { blobFromUrl } from '../components/AIDesignStudio/fileUpload';
import { sessionId } from '../services/apiClient';
import { appendMyJob, saveDraft, readDraft, clearDraft } from '../controllers/useAIDesignStudioController';
import { isLoggedIn } from '../services/authApi';
import { fetchBalance } from '../services/creditsApi';

const SAMPLE_ROOMS = [
  {
    id: 'sample-living',
    title: 'Sunlit living room',
    type: 'living',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'sample-bedroom',
    title: 'Calm modern bedroom',
    type: 'bedroom',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'sample-kitchen',
    title: 'Warm contemporary kitchen',
    type: 'kitchen',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85',
  },
];

/**
 * Web entry for the AI Design Studio wizard. Uploads happen eagerly as soon
 * as an image is chosen/dropped (see uploadRoomImage/uploadSampleRoom below)
 * so the draft is fully JSON-serializable — no File/Blob — and can survive
 * the login detour via localStorage (user.md §5).
 */
export default function AIDesignStudioFlowView({ navigation, route }) {
  const startWithSample = Boolean(route?.params?.sample);
  const resumeDraft = route?.params?.resumeDraft ? readDraft() : null;

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingJobPayload, setPendingJobPayload] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState(null);
  const [creditBalance, setCreditBalance] = useState(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      setCreditBalance(null);
      return undefined;
    }
    let active = true;
    fetchBalance()
      .then((balance) => active && setCreditBalance(balance))
      .catch(() => active && setCreditBalance(null));
    return () => { active = false; };
  }, []);

  const uploadRoomImage = useCallback(async (file, type = 'room_photo') => {
    const uploaded = await uploadAsset(file, type);
    return { assetId: uploaded.assetId, url: uploaded.url };
  }, []);

  const uploadSampleRoom = useCallback(async (sample) => {
    const { blob, filename } = await blobFromUrl(sample.image, `${sample.id}.jpg`);
    const uploaded = await uploadAsset(blob, 'room_photo', filename);
    return { assetId: uploaded.assetId, url: uploaded.url };
  }, []);

  /**
   * Called when the wizard's final "Generate" step is submitted. `payload`
   * already carries resolved roomPhotoAssetId/roomMapAssetId (uploaded at
   * selection time) — no upload happens here. Gates on auth (user.md §3.3):
   * guests get the draft saved + routed to login; authenticated users see
   * the credit confirmation modal before anything is created server-side.
   */
  const handleSubmitRequest = useCallback(
    (payload) => {
      if (!payload.roomPhotoAssetId) {
        return Promise.reject(new Error('Please wait for your room photo to finish uploading.'));
      }

      const preferences = {
        colourPalettes: payload.preferences?.colourPalettes || [],
        materials: payload.preferences?.materials || [],
        mood: payload.preferences?.mood,
        budget: payload.preferences?.budget,
        layout: payload.preferences?.layout,
        notes: payload.preferences?.notes || '',
      };
      if (payload.preferences?.customColorHex) preferences.customColorHex = payload.preferences.customColorHex;

      const jobPayload = {
        roomPhotoAssetId: payload.roomPhotoAssetId,
        roomType: payload.roomType,
        styleId: payload.styleId,
        preferences,
        options: { conceptCount: payload.options?.conceptCount || 4 },
        sessionId,
      };
      if (payload.roomType === 'other') jobPayload.roomTypeOther = payload.roomTypeOther;
      if (payload.roomMapAssetId) jobPayload.roomMapAssetId = payload.roomMapAssetId;

      if (!isLoggedIn()) {
        saveDraft({
          draftId: `draft_${Date.now()}`,
          assetId: payload.roomPhotoAssetId,
          roomMapAssetId: payload.roomMapAssetId || null,
          previewUrl: payload.roomPreviewUrl,
          roomType: payload.roomType,
          roomTypeOther: payload.roomTypeOther,
          styleId: payload.styleId,
          preferences: payload.preferences,
          options: jobPayload.options,
          lastStep: 'review',
        });
        navigation?.navigate?.('AuthLogin', {
          returnTo: { screen: 'AIDesignStudio', params: { resumeDraft: true } },
          gateMessage: 'Your room is ready. Log in to generate and save your four concepts.',
        });
        return Promise.resolve();
      }

      setPendingJobPayload(jobPayload);
      setPendingPreviewUrl(payload.roomPreviewUrl);
      setConfirmVisible(true);
      return Promise.resolve();
    },
    [navigation]
  );

  const handleConfirmGenerate = useCallback(async () => {
    const data = await createDesignJob(pendingJobPayload);
    if (data?.jobId) appendMyJob(data.jobId);
    clearDraft();
    setConfirmVisible(false);
    navigation?.navigate?.('AIDesignStudioProgress', {
      jobId: data.jobId,
      requestPayload: pendingJobPayload,
      previewUrl: pendingPreviewUrl,
    });
  }, [navigation, pendingJobPayload, pendingPreviewUrl]);

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackTitle}>AI Design Studio</Text>
        <Text style={styles.fallbackBody}>
          The design studio wizard is available on the web app. Open this project in a browser to upload a room and generate concepts.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <AIDesignStudioFlow
        sampleRooms={SAMPLE_ROOMS}
        startWithSample={startWithSample}
        initialDraft={resumeDraft}
        uploadRoomImage={uploadRoomImage}
        uploadSampleRoom={uploadSampleRoom}
        onSubmitRequest={handleSubmitRequest}
        onHomePress={() => navigation?.navigate?.('Home')}
        creditBalance={creditBalance}
        onCreditsPress={() => navigation?.navigate?.('CreditsPackages')}
      />
      <GenerationConfirmModal
        visible={confirmVisible}
        onClose={() => setConfirmVisible(false)}
        onConfirm={handleConfirmGenerate}
        onAddCredits={() => {
          setConfirmVisible(false);
          navigation?.navigate?.('CreditsPackages');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f1ea', overflow: 'scroll' },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#f5f1ea',
  },
  fallbackTitle: { fontSize: 24, fontWeight: '600', marginBottom: 12, color: '#252521' },
  fallbackBody: { fontSize: 14, lineHeight: 22, color: '#77736c', textAlign: 'center', maxWidth: 420 },
});
