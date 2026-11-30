import React, { useState } from 'react';
import { Modal, View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { SITE_COLORS, SITE_FONTS } from '../../theme/siteTheme';
import { SPACE } from '../../theme/theme';
import { confirmCheckout } from '../../services/creditsApi';

/**
 * Razorpay-shaped mock checkout (user.md §9). Dev-only Success/Failure/
 * Cancelled buttons stand in for the real gateway outcome until Razorpay
 * credentials are configured server-side (config/razorpay.js).
 */
export default function MockCheckoutModal({ visible, order, onClose, onSettled }) {
  const [outcome, setOutcome] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);

  const choose = async (choice) => {
    if (!order) return;
    setOutcome(choice);
    setError(null);
    try {
      const result = await confirmCheckout(order.orderId, choice);
      if (result.status === 'success') {
        setReceipt(result.receipt);
        onSettled?.(result);
      } else {
        setReceipt(null);
        onSettled?.(result);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not confirm this payment. Please try again.');
      setOutcome(null);
    }
  };

  const handleClose = () => {
    setOutcome(null);
    setReceipt(null);
    setError(null);
    onClose?.();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.brand}>Mock Razorpay Checkout</Text>
          <Text style={styles.devTag}>Development mode — no real payment is made</Text>

          {order ? (
            <View style={styles.summary}>
              <Text style={styles.summaryLine}>{order.packageName}</Text>
              <Text style={styles.amount}>₹{Number(order.amount).toLocaleString('en-IN')}</Text>
            </View>
          ) : null}

          {outcome && !receipt && !error ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={SITE_COLORS.brown} />
              <Text style={styles.loadingText}>Processing…</Text>
            </View>
          ) : receipt ? (
            <View style={styles.receipt}>
              <Text style={styles.receiptTitle}>Payment successful</Text>
              <Text style={styles.receiptLine}>Payment ID: {receipt.mockPaymentId}</Text>
              <Text style={styles.receiptLine}>Credits added: {receipt.creditsAdded}</Text>
              <Pressable style={styles.primaryBtn} onPress={handleClose}>
                <Text style={styles.primaryBtnText}>Done</Text>
              </Pressable>
            </View>
          ) : outcome && outcome !== 'success' ? (
            <View style={styles.receipt}>
              <Text style={styles.failedTitle}>{outcome === 'cancelled' ? 'Payment cancelled' : 'Payment failed'}</Text>
              <Text style={styles.receiptLine}>No credits were added. You can try again.</Text>
              <Pressable style={styles.primaryBtn} onPress={() => setOutcome(null)}>
                <Text style={styles.primaryBtnText}>Try Again</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {!!error && <Text style={styles.errorText}>{error}</Text>}
              <Text style={styles.chooseLabel}>Simulate a gateway outcome:</Text>
              <Pressable style={styles.successBtn} onPress={() => choose('success')}>
                <Text style={styles.successBtnText}>Simulate Success</Text>
              </Pressable>
              <Pressable style={styles.secondaryBtn} onPress={() => choose('failure')}>
                <Text style={styles.secondaryBtnText}>Simulate Failure</Text>
              </Pressable>
              <Pressable style={styles.secondaryBtn} onPress={() => choose('cancelled')}>
                <Text style={styles.secondaryBtnText}>Cancel Payment</Text>
              </Pressable>
            </>
          )}

          {!receipt && !outcome ? (
            <Pressable style={styles.closeLink} onPress={handleClose}>
              <Text style={styles.closeLinkText}>Close</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(37,37,33,0.56)', alignItems: 'center', justifyContent: 'center', padding: SPACE.xl },
  card: { width: '100%', maxWidth: 420, backgroundColor: SITE_COLORS.white, padding: SPACE.xxl },
  brand: { fontFamily: SITE_FONTS.display, fontSize: 22, color: SITE_COLORS.ink, marginBottom: SPACE.xs },
  devTag: { fontFamily: SITE_FONTS.body, fontSize: 10.5, color: SITE_COLORS.brown, backgroundColor: SITE_COLORS.sand, padding: SPACE.sm, marginBottom: SPACE.lg },
  summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACE.md, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line, marginBottom: SPACE.lg },
  summaryLine: { fontFamily: SITE_FONTS.body, fontSize: 13, color: SITE_COLORS.ink, fontWeight: '600' },
  amount: { fontFamily: SITE_FONTS.display, fontSize: 20, color: SITE_COLORS.brown },
  chooseLabel: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted, marginBottom: SPACE.sm },
  successBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 13, alignItems: 'center', marginBottom: SPACE.sm },
  successBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },
  secondaryBtn: { borderWidth: 1, borderColor: SITE_COLORS.line, paddingVertical: 13, alignItems: 'center', marginBottom: SPACE.sm },
  secondaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.ink },
  errorText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.danger, marginBottom: SPACE.md },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingVertical: SPACE.xl },
  loadingText: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.muted },
  receipt: { paddingVertical: SPACE.sm },
  receiptTitle: { fontFamily: SITE_FONTS.display, fontSize: 18, color: SITE_COLORS.success, marginBottom: SPACE.sm },
  failedTitle: { fontFamily: SITE_FONTS.display, fontSize: 18, color: SITE_COLORS.danger, marginBottom: SPACE.sm },
  receiptLine: { fontFamily: SITE_FONTS.body, fontSize: 12, color: SITE_COLORS.ink, marginBottom: SPACE.xs },
  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: 13, alignItems: 'center', marginTop: SPACE.md },
  primaryBtnText: { fontFamily: SITE_FONTS.body, fontSize: 11, fontWeight: '700', color: SITE_COLORS.white },
  closeLink: { alignItems: 'center', marginTop: SPACE.md },
  closeLinkText: { fontFamily: SITE_FONTS.body, fontSize: 11, color: SITE_COLORS.muted },
});
