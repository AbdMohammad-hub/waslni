import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Pressable, 
  StyleSheet, 
  useColorScheme,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { useTripStore } from '@/store/tripStore';
import { paymentsApi, ratingsApi } from '@/services/api';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function BookingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const { myBookings, getMyBookings, cancelBooking, isLoading } = useTripStore();

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  useEffect(() => {
    getMyBookings();
  }, []);

  const handleCancelBooking = (bookingId: string) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(bookingId);
              Alert.alert('Success', 'Booking cancelled');
            } catch (e) {
              // Error handled by store
            }
          }
        }
      ]
    );
  };

  const handlePayment = async (method: 'CASH' | 'VISA' | 'WALLET') => {
    if (!selectedBooking) return;

    try {
      await paymentsApi.create(selectedBooking.id, method);
      setShowPaymentModal(false);
      await getMyBookings();
      Alert.alert('Success', method === 'CASH' ? 'Cash payment selected' : 'Payment successful');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Payment failed');
    }
  };

  const handleRating = async () => {
    if (!selectedBooking) return;

    try {
      await ratingsApi.create(selectedBooking.tripId, rating, ratingComment);
      setShowRatingModal(false);
      Alert.alert('Thank you!', 'Your rating has been submitted');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit rating');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return colors.info;
      case 'PAID': return colors.success;
      case 'COMPLETED': return colors.success;
      case 'CANCELLED': return colors.error;
      default: return colors.warning;
    }
  };

  const renderBookingCard = ({ item }: { item: any }) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
        <Text style={styles.bookingDate}>{formatDate(item.createdAt)}</Text>
      </View>

      {item.trip && (
        <View style={styles.routeContainer}>
          <View style={styles.routePoint}>
            <Ionicons name="location" size={18} color={colors.success} />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.trip.pickup?.address || 'Pickup'}
            </Text>
          </View>
          <View style={styles.routePoint}>
            <Ionicons name="flag" size={18} color={colors.error} />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.trip.destination?.address || 'Destination'}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.bookingDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="people" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{item.seatsBooked} seats</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cash" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>
            {item.trip ? item.trip.fare * item.seatsBooked : 0} ILS
          </Text>
        </View>
      </View>

      <View style={styles.bookingActions}>
        {item.status === 'CONFIRMED' && (
          <>
            <Pressable 
              style={[styles.actionButton, styles.payButton]}
              onPress={() => {
                setSelectedBooking(item);
                setShowPaymentModal(true);
              }}
            >
              <Ionicons name="wallet" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Pay Now</Text>
            </Pressable>
            <Pressable 
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handleCancelBooking(item.id)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </>
        )}
        {item.status === 'COMPLETED' && (
          <Pressable 
            style={[styles.actionButton, styles.rateButton]}
            onPress={() => {
              setSelectedBooking(item);
              setShowRatingModal(true);
            }}
          >
            <Ionicons name="star" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Rate Trip</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <FlatList
        data={myBookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBookingCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={getMyBookings}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="ticket-outline" size={64} color={colors.textMuted} />
            <Text style={styles.emptyText}>No bookings yet</Text>
            <Text style={styles.emptySubtext}>Book a ride to see it here</Text>
          </View>
        }
      />

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Payment Method</Text>
              <Pressable onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <Pressable 
              style={styles.paymentOption}
              onPress={() => handlePayment('CASH')}
            >
              <Ionicons name="cash" size={32} color={colors.success} />
              <View style={styles.paymentOptionText}>
                <Text style={styles.paymentOptionTitle}>Cash</Text>
                <Text style={styles.paymentOptionDesc}>Pay driver directly</Text>
              </View>
            </Pressable>

            <Pressable 
              style={styles.paymentOption}
              onPress={() => handlePayment('VISA')}
            >
              <Ionicons name="card" size={32} color={colors.info} />
              <View style={styles.paymentOptionText}>
                <Text style={styles.paymentOptionTitle}>Credit/Debit Card</Text>
                <Text style={styles.paymentOptionDesc}>Pay securely online</Text>
              </View>
            </Pressable>

            <Pressable 
              style={styles.paymentOption}
              onPress={() => handlePayment('WALLET')}
            >
              <Ionicons name="wallet" size={32} color={colors.secondary} />
              <View style={styles.paymentOptionText}>
                <Text style={styles.paymentOptionTitle}>E-Wallet</Text>
                <Text style={styles.paymentOptionDesc}>Use your wallet balance</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRatingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Rate Your Trip</Text>
              <Pressable onPress={() => setShowRatingModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setRating(star)}>
                  <Ionicons 
                    name={star <= rating ? 'star' : 'star-outline'} 
                    size={40} 
                    color={colors.warning} 
                  />
                </Pressable>
              ))}
            </View>

            <Pressable 
              style={styles.submitRatingButton}
              onPress={handleRating}
            >
              <Text style={styles.submitRatingText}>Submit Rating</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: Spacing.md,
  },
  bookingCard: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
  },
  bookingDate: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  routeContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  routeText: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    color: colors.text,
  },
  bookingDetails: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  detailText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  bookingActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  payButton: {
    backgroundColor: colors.primary,
  },
  cancelButton: {
    backgroundColor: colors.surfaceVariant,
  },
  rateButton: {
    backgroundColor: colors.warning,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: Fonts.sizes.sm,
    color: colors.textMuted,
    marginTop: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  paymentOptionText: {
    flex: 1,
  },
  paymentOptionTitle: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  paymentOptionDesc: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  ratingStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  submitRatingButton: {
    backgroundColor: colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  submitRatingText: {
    color: '#fff',
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
  },
});

