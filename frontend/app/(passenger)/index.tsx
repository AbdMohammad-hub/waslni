import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Pressable, 
  StyleSheet, 
  useColorScheme,
  TextInput,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function FindRidesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { trips, searchTrips, bookTrip, isLoading, error, clearError } = useTripStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [seats, setSeats] = useState('1');
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    searchTrips();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      clearError();
    }
  }, [error]);

  const handleBookTrip = async () => {
    if (!selectedTrip) return;
    
    try {
      await bookTrip(selectedTrip.id, parseInt(seats));
      setShowBookingModal(false);
      setSelectedTrip(null);
      Alert.alert('Success', 'Trip booked successfully!');
    } catch (e) {
      // Error handled by store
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

  const renderTripCard = ({ item }: { item: any }) => (
    <Pressable 
      style={styles.tripCard}
      onPress={() => {
        setSelectedTrip(item);
        setShowBookingModal(true);
      }}
    >
      <View style={styles.tripHeader}>
        <View style={styles.driverInfo}>
          <Ionicons name="person-circle" size={40} color={colors.primary} />
          <View>
            <Text style={styles.driverName}>{item.driver?.name || 'Driver'}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color={colors.warning} />
              <Text style={styles.ratingText}>{item.driver?.rating || '4.5'}</Text>
            </View>
          </View>
        </View>
        <View style={styles.fareContainer}>
          <Text style={styles.fareAmount}>{item.fare} ILS</Text>
          <Text style={styles.fareLabel}>per seat</Text>
        </View>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <Ionicons name="location" size={20} color={colors.success} />
          <View style={styles.routeTextContainer}>
            <Text style={styles.routeLabel}>From</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {item.pickup?.address || 'Pickup location'}
            </Text>
          </View>
        </View>
        <View style={styles.routeDivider} />
        <View style={styles.routePoint}>
          <Ionicons name="flag" size={20} color={colors.error} />
          <View style={styles.routeTextContainer}>
            <Text style={styles.routeLabel}>To</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {item.destination?.address || 'Destination'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tripFooter}>
        <View style={styles.tripMeta}>
          <Ionicons name="time" size={16} color={colors.textSecondary} />
          <Text style={styles.tripMetaText}>{formatDate(item.pickupTime)}</Text>
        </View>
        <View style={styles.tripMeta}>
          <Ionicons name="people" size={16} color={colors.textSecondary} />
          <Text style={styles.tripMetaText}>{item.availableSeats} seats left</Text>
        </View>
      </View>

      <View style={styles.carInfo}>
        <Ionicons name="car" size={16} color={colors.textMuted} />
        <Text style={styles.carInfoText}>
          {item.driver?.carColor} {item.driver?.carModel} • {item.driver?.plateNumber}
        </Text>
      </View>
    </Pressable>
  );

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by destination..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <Pressable style={styles.filterButton} onPress={() => searchTrips()}>
          <Ionicons name="options" size={24} color={colors.primary} />
        </Pressable>
      </View>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        renderItem={renderTripCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={() => searchTrips()}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="car-sport" size={64} color={colors.textMuted} />
            <Text style={styles.emptyText}>No rides available</Text>
            <Text style={styles.emptySubtext}>Pull to refresh or try again later</Text>
          </View>
        }
      />

      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBookingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book Trip</Text>
              <Pressable onPress={() => setShowBookingModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            {selectedTrip && (
              <>
                <View style={styles.modalTripInfo}>
                  <Text style={styles.modalRouteText}>
                    {selectedTrip.pickup?.address} → {selectedTrip.destination?.address}
                  </Text>
                  <Text style={styles.modalDateText}>
                    {formatDate(selectedTrip.pickupTime)}
                  </Text>
                </View>

                <View style={styles.seatsContainer}>
                  <Text style={styles.seatsLabel}>Number of Seats</Text>
                  <View style={styles.seatsSelector}>
                    <Pressable 
                      style={styles.seatButton}
                      onPress={() => setSeats(Math.max(1, parseInt(seats) - 1).toString())}
                    >
                      <Ionicons name="remove" size={24} color={colors.text} />
                    </Pressable>
                    <Text style={styles.seatsCount}>{seats}</Text>
                    <Pressable 
                      style={styles.seatButton}
                      onPress={() => setSeats(Math.min(selectedTrip.availableSeats, parseInt(seats) + 1).toString())}
                    >
                      <Ionicons name="add" size={24} color={colors.text} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.totalContainer}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalAmount}>
                    {selectedTrip.fare * parseInt(seats)} ILS
                  </Text>
                </View>

                <Pressable 
                  style={styles.bookButton}
                  onPress={handleBookTrip}
                >
                  <Text style={styles.bookButtonText}>Confirm Booking</Text>
                </Pressable>
              </>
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
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.sm,
    fontSize: Fonts.sizes.md,
    color: colors.text,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  tripCard: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  driverName: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  fareContainer: {
    alignItems: 'flex-end',
  },
  fareAmount: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  fareLabel: {
    fontSize: Fonts.sizes.xs,
    color: colors.textMuted,
  },
  routeContainer: {
    marginBottom: Spacing.md,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  routeTextContainer: {
    flex: 1,
  },
  routeLabel: {
    fontSize: Fonts.sizes.xs,
    color: colors.textMuted,
  },
  routeAddress: {
    fontSize: Fonts.sizes.md,
    color: colors.text,
  },
  routeDivider: {
    width: 2,
    height: 20,
    backgroundColor: colors.border,
    marginLeft: 9,
    marginVertical: 4,
  },
  tripFooter: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  tripMetaText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  carInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  carInfoText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textMuted,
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
  modalTripInfo: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  modalRouteText: {
    fontSize: Fonts.sizes.md,
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  modalDateText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  seatsContainer: {
    marginBottom: Spacing.lg,
  },
  seatsLabel: {
    fontSize: Fonts.sizes.md,
    color: colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  seatsSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  seatButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatsCount: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
    minWidth: 40,
    textAlign: 'center',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    fontSize: Fonts.sizes.lg,
    color: colors.textSecondary,
  },
  totalAmount: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  bookButton: {
    backgroundColor: colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
  },
});

