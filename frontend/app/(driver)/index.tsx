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
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function DriverTripsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { 
    driverTrips, 
    getDriverTrips, 
    startTrip, 
    completeTrip, 
    cancelTrip,
    getTripBookings,
    isLoading 
  } = useTripStore();

  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [tripBookings, setTripBookings] = useState<any[]>([]);
  const [showBookingsModal, setShowBookingsModal] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED'>('ALL');

  useEffect(() => {
    getDriverTrips();
  }, []);

  const handleViewBookings = async (trip: any) => {
    try {
      const bookings = await getTripBookings(trip.id);
      setTripBookings(bookings);
      setSelectedTrip(trip);
      setShowBookingsModal(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to load bookings');
    }
  };

  const handleStartTrip = (tripId: string) => {
    Alert.alert(
      'Start Trip',
      'Are you ready to start this trip?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: async () => {
            try {
              await startTrip(tripId);
              router.push('/(driver)/active-trip');
            } catch (e) {}
          }
        }
      ]
    );
  };

  const handleCancelTrip = (tripId: string) => {
    Alert.alert(
      'Cancel Trip',
      'Are you sure you want to cancel this trip? All passengers will be notified.',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes, Cancel', 
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelTrip(tripId);
              Alert.alert('Success', 'Trip cancelled');
            } catch (e) {}
          }
        }
      ]
    );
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
      case 'SCHEDULED': return colors.info;
      case 'ACTIVE': return colors.warning;
      case 'COMPLETED': return colors.success;
      case 'CANCELLED': return colors.error;
      default: return colors.textMuted;
    }
  };

  const filteredTrips = driverTrips.filter(trip => 
    filter === 'ALL' || trip.status === filter
  );

  const renderTripCard = ({ item }: { item: any }) => (
    <View style={styles.tripCard}>
      <View style={styles.tripHeader}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
        <Text style={styles.tripDate}>{formatDate(item.pickupTime)}</Text>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <Ionicons name="location" size={18} color={colors.success} />
          <Text style={styles.routeText} numberOfLines={1}>
            {item.pickup?.address || 'Pickup'}
          </Text>
        </View>
        <View style={styles.routePoint}>
          <Ionicons name="flag" size={18} color={colors.error} />
          <Text style={styles.routeText} numberOfLines={1}>
            {item.destination?.address || 'Destination'}
          </Text>
        </View>
      </View>

      <View style={styles.tripDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="cash" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{item.fare} ILS</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="people" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>
            {item.totalSeats - item.availableSeats}/{item.totalSeats} booked
          </Text>
        </View>
      </View>

      <View style={styles.tripActions}>
        <Pressable 
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => handleViewBookings(item)}
        >
          <Ionicons name="list" size={18} color={colors.primary} />
          <Text style={styles.secondaryButtonText}>Bookings</Text>
        </Pressable>

        {item.status === 'SCHEDULED' && (
          <>
            <Pressable 
              style={[styles.actionButton, styles.primaryButton]}
              onPress={() => handleStartTrip(item.id)}
            >
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.primaryButtonText}>Start</Text>
            </Pressable>
            <Pressable 
              style={[styles.actionButton, styles.dangerButton]}
              onPress={() => handleCancelTrip(item.id)}
            >
              <Ionicons name="close" size={18} color={colors.error} />
            </Pressable>
          </>
        )}

        {item.status === 'ACTIVE' && (
          <Pressable 
            style={[styles.actionButton, styles.successButton]}
            onPress={() => router.push('/(driver)/active-trip')}
          >
            <Ionicons name="navigate" size={18} color="#fff" />
            <Text style={styles.primaryButtonText}>Track</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        {(['ALL', 'SCHEDULED', 'ACTIVE', 'COMPLETED'] as const).map((f) => (
          <Pressable 
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredTrips}
        keyExtractor={(item) => item.id}
        renderItem={renderTripCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={getDriverTrips}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={64} color={colors.textMuted} />
            <Text style={styles.emptyText}>No trips found</Text>
            <Text style={styles.emptySubtext}>Create a new trip to get started</Text>
          </View>
        }
      />

      {/* Bookings Modal */}
      <Modal
        visible={showBookingsModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBookingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Trip Bookings</Text>
              <Pressable onPress={() => setShowBookingsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            {tripBookings.length === 0 ? (
              <View style={styles.emptyBookings}>
                <Ionicons name="people-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyBookingsText}>No bookings yet</Text>
              </View>
            ) : (
              tripBookings.map((booking, index) => (
                <View key={booking.id} style={styles.bookingItem}>
                  <View style={styles.bookingInfo}>
                    <Ionicons name="person" size={24} color={colors.primary} />
                    <View>
                      <Text style={styles.bookingName}>{booking.passengerName}</Text>
                      <Text style={styles.bookingPhone}>{booking.passengerPhone}</Text>
                    </View>
                  </View>
                  <View style={styles.bookingMeta}>
                    <Text style={styles.bookingSeats}>{booking.seatsBooked} seats</Text>
                    <View style={[
                      styles.bookingStatus, 
                      { backgroundColor: getStatusColor(booking.status) + '20' }
                    ]}>
                      <Text style={[styles.bookingStatusText, { color: getStatusColor(booking.status) }]}>
                        {booking.status}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            )}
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
  filterContainer: {
    flexDirection: 'row',
    padding: Spacing.sm,
    gap: Spacing.xs,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterButton: {
    flex: 1,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  filterButtonActive: {
    backgroundColor: colors.primary + '20',
  },
  filterText: {
    fontSize: Fonts.sizes.xs,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  listContent: {
    padding: Spacing.md,
  },
  tripCard: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  tripHeader: {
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
  tripDate: {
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
  tripDetails: {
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
  tripActions: {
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
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surfaceVariant,
  },
  successButton: {
    backgroundColor: colors.success,
  },
  dangerButton: {
    backgroundColor: colors.error + '20',
    flex: 0,
    paddingHorizontal: Spacing.md,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: Fonts.sizes.sm,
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
    maxHeight: '70%',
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
  emptyBookings: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyBookingsText: {
    fontSize: Fonts.sizes.md,
    color: colors.textMuted,
    marginTop: Spacing.sm,
  },
  bookingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bookingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bookingName: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  bookingPhone: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  bookingMeta: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  bookingSeats: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  bookingStatus: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  bookingStatusText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
  },
});

