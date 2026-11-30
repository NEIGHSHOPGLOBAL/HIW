import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, TYPE, SPACE } from '../theme/theme';
import { PROGRESS_TIPS, appendMyJob } from '../controllers/useAIDesignStudioController';
import { getDesignJob } from '../services/aiDesignStudioApi';
import ProgressBar from '../components/AIDesignStudio/ProgressBar';

const POLL_MS = 3000;
const TIP_MS = 4000;

/**
 * "Try Again" on failure sends the user back to Start (step 1) to restart the
 * wizard from scratch, rather than back to Review — the posted requestPayload
 * is in the backend's nested shape and isn't easily reconstituted into the
 * Review screen's flat params, so a clean restart is the simplest safe choice.
 */
export default function AIDesignStudioProgressView({ navigation, route }) {
  const { jobId, requestPayload, previewUrl } = route?.params || {};
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState(jobId ? 'queued' : 'missing');
  const [errorMessage, setErrorMessage] = useState(null);
  const [tipIndex, setTipIndex] = useState(0);
  const pollRef = useRef(null);
  const tipRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    tipRef.current = setInterval(() => {
      setTipIndex((i) => (i + 1) % PROGRESS_TIPS.length);
    }, TIP_MS);
    return () => clearInterval(tipRef.current);
  }, []);

  useEffect(() => {
    if (!jobId) return undefined;

    const poll = async () => {
      try {
        const data = await getDesignJob(jobId);
        if (doneRef.current) return;
        setProgress(data.progress || 0);

        if (data.status === 'completed') {
          doneRef.current = true;
          clearInterval(pollRef.current);
          appendMyJob(jobId);
          navigation?.replace?.('AIDesignStudioResults', {
            jobId,
            designs: data.designs || [],
            requestPayload,
            previewUrl,
          });
        } else if (data.status === 'failed') {
          doneRef.current = true;
          clearInterval(pollRef.current);
          setStatus('failed');
          setErrorMessage(data.error?.message || 'Design generation failed. Please try again.');
        } else {
          setStatus(data.status || 'processing');
        }
      } catch (e) {
        // transient network hiccup — keep polling, surface error only if it persists
      }
    };

    poll();
    pollRef.current = setInterval(poll, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [jobId]);

  if (!jobId) {
    return (
      <View style={styles.root}>
        <View style={styles.centerWrap}>
          <Text style={[TYPE.displaySm, styles.title]}>Nothing to generate</Text>
          <Text style={[TYPE.body, styles.subtitle]}>We couldn't find a design job to track.</Text>
          <Pressable style={styles.primaryBtn} onPress={() => navigation?.navigate?.('AIDesignStudio')}>
            <Text style={styles.primaryBtnText}>Back to AI Design Studio</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (status === 'failed') {
    return (
      <View style={styles.root}>
        <View style={styles.centerWrap}>
          <Text style={styles.failIcon}>⚠️</Text>
          <Text style={[TYPE.displaySm, styles.title]}>We hit a snag</Text>
          <Text style={[TYPE.body, styles.subtitle]}>{errorMessage}</Text>
          <Pressable style={styles.primaryBtn} onPress={() => navigation?.navigate?.('AIDesignStudioStart')}>
            <Text style={styles.primaryBtnText}>Try Again</Text>
          </Pressable>
          <Pressable style={styles.cancelLink} onPress={() => navigation?.navigate?.('Home')}>
            <Text style={styles.cancelLinkText}>Cancel and go Home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.centerWrap}>
        <Text style={[TYPE.displayMd, styles.title]}>Creating Your Dream Space…</Text>
        <Text style={[TYPE.body, styles.subtitle]}>{PROGRESS_TIPS[tipIndex]}</Text>

        <View style={styles.progressWrap}>
          <ProgressBar progress={progress} />
          <Text style={[TYPE.small, styles.progressLabel]}>{Math.round(progress)}%</Text>
        </View>

        <Pressable style={styles.cancelLink} onPress={() => navigation?.navigate?.('Home')}>
          <Text style={styles.cancelLinkText}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background, minHeight: '100%' },
  centerWrap: {
    flex: 1,
    maxWidth: 520,
    width: '100%',
    marginHorizontal: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.huge,
    gap: SPACE.md,
  },
  title: { color: COLORS.primary, textAlign: 'center' },
  subtitle: { color: COLORS.inkMuted, textAlign: 'center', marginBottom: SPACE.lg },
  progressWrap: { width: '100%', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.md },
  progressLabel: { color: COLORS.inkMuted },
  failIcon: { fontSize: 40 },
  primaryBtn: { backgroundColor: COLORS.accent2, paddingHorizontal: SPACE.xxl, paddingVertical: SPACE.lg, borderRadius: 999, marginTop: SPACE.md },
  primaryBtnText: { ...TYPE.bodySemibold, color: COLORS.surface },
  cancelLink: { marginTop: SPACE.lg },
  cancelLinkText: { ...TYPE.small, color: COLORS.inkMuted, textDecorationLine: 'underline' },
});
