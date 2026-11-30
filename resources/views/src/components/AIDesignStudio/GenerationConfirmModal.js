import React, { useEffect, useState } from 'react';
import { Modal, View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { SITE_COLORS, SITE_FONTS } from '../../theme/siteTheme';
import { SPACE } from '../../theme/theme';
import { fetchBalance } from '../../services/creditsApi';

const GENERATION_COST = 4;

/**
 * Shown right before a logged-in user's design job is actually created
 * (user.md §5, §6). Credits are never touched just by opening this modal —
 * only confirming calls onConfirm, which creates the job server-side where
 * the real debit happens.
 */
export default function GenerationConfirmModal({ visible, onClose, onConfirm, onAddCredits }) {
  const [balance, setBalance] = useState(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!visible) return;
    setLoadingBalance(true);
    setError(null);
    fetchBalance()
      .then(setBalance)
      .catch(() => setError('Could not load your credit balance.'))
      .finally(() => setLoadingBalance(false));
  }, [visible]);

  const insufficient = balance !== null && balance < GENERATION_COST;

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm?.();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not start generation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Generate your 4 concepts?</Text>

          {loadingBalance ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={SITE_COLORS.brown} />
              <Text style={styles.loadingText}>Checking your credit balance…</Text>
            </View>
          ) : insufficient ? (
            <>
              <Text style={styles.insufficientText}>
                You need {GENERATION_COST} credits for this generation and currently have {balance}. Add credits to continue.
              </Text>
              <View style={styles.rowButtons}>
                <Pressable style={styles.secondaryBtn} onPress={onClose}>
                  <Text style={styles.secondaryBtnText}>Back to design</Text>
                </Pressable>
                <Pressable style={styles.primaryBtn} onPress={onAddCredits}>
                  <Text style={styles.primaryBtnText}>Add Credits</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>Balance</Text>
                <Text style={styles.balanceValue}>{balance} credits</Text>
              </View>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>This generation</Text>
                <Text style={styles.balanceValue}>{GENERATION_COST} credits</Text>
              </View>
              <View style={[styles.balanceRow, styles.balanceRowFinal]}>
                <Text style={styles.balanceLabel}>Remaining after</Text>
                <Text style={styles.balanceValueFinal}>{balance - GENERATION_COST} credits</Text>
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}

              <View style={styles.rowButtons}>
                <Pressable style={styles.secondaryBtn} onPress={onClose} disabled={submitting}>
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.primaryBtn, submitting && styles.disabled]} onPress={handleConfirm} disabled={submitting}>
                  {submitting ? <ActivityIndicator size="small" color={SITE_COLORS.white} /> : <Text style={styles.primaryBtnText}>Confirm & Generate</Text>}
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(37,37,33,0.56)', alignItems: 'center', justifyContent: 'center', padding: SPACE.xl },
  card: { width: '100%', maxWidth: 440, backgroundColor: SITE_COLORS.white, padding: SPACE.xxl },
  title: { fontFamily: SITE_FONTS.display, fontSize: 24, color: SITE_COLORS.ink, marginBottom: SPACE.lg },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingVertical: SPACE.lg },
  loadingText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.muted },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACE.sm, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line },
  balanceRowFinal: { borderBottomWidth: 0, marginTop: SPACE.xs },
  balanceLabel: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.muted },
  balanceValue: { fontFamily: SITE_FONTS.body, fontSize: 13, fontWeight: '700', color: SITE_COLORS.ink },
  balanceValueFinal: { fontFamily: SITE_FONTS.display, fontSize: 18, color: SITE_COLORS.brown },
  insufficientText: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.ink, lineHeight: 20, marginBottom: SPACE.lg },
  errorText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginTop: SPACE.md },
  rowButtons: { flexDirection: 'row', gap: SPACE.md, marginTop: SPACE.xl },
  secondaryBtn: { flex: 1, borderWidth: 1, borderColor: SITE_COLORS.ink, paddingVertical: 13, alignItems: 'center' },
  secondaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink },
  primaryBtn: { flex: 1, backgroundColor: SITE_COLORS.ink, paddingVertical: 13, alignItems: 'center' },
  disabled: { opacity: 0.7 },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },
});
