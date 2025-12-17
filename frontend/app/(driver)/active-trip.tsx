import { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Pressable, 
  StyleSheet, 
  useColorScheme,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useTripStore } from '@/store/tripStore';
import { driverApi } from '@/services/api';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ActiveTripScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { driverTrips, completeTrip, getDriverTrips } = useTripStore();

  const [currentLocation, setCurrentLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  const activeTrip = driverTrips.find(t => t.status === 'ACTIVE');

  useEffect(() => {
    getDriverTrips();
    requestLocationPermission();

    return () => {
      stopTracking();
    };
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required for tracking');
      return;
    }

    const location = await Location.getCurrentPositionAsync({});
    setCurrentLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
  };

  const startTracking = async () => {
    try {
      setIsTracking(true);
      
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000, // 3 seconds
          distanceInterval: 10, // 10 meters
        },
        (location) => {
          const { latitude, longitude } = location.coords;
          setCurrentLocation({ latitude, longitude });
          
          // Send location to server
          driverApi.updateLocation(latitude, longitude).catch(console.error);
        }
      );
    } catch (error) {
      console.error('Error starting location tracking:', error);
      setIsTracking(false);
    }
  };

  const stopTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    setIsTracking(false);
  };

  const handleCompleteTrip = async () => {
    if (!activeTrip) return;

    Alert.alert(
      'Complete Trip',
      'Are you sure you want to complete this trip?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Complete', 
          onPress: async () => {
            try {
              stopTracking();
              await completeTrip(activeTrip.id);
              Alert.alert('Success', 'Trip completed successfully');
              router.push('/(driver)');
            } catch (e) {}
          }
        }
      ]
    );
  };

  const styles = createStyles(colors);

  if (!activeTrip) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="car-outline" size={80} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>No Active Trip</Text>
        <Text style={styles.emptySubtitle}>
          Start a scheduled trip to begin tracking
        </Text>
        <Pressable 
          style={styles.goToTripsButton}
          onPress={() => router.push('/(driver)')}
        >
          <Text style={styles.goToTripsText}>View My Trips</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <Ionicons name="map" size={64} color={colors.textMuted} />
          <Text style={styles.mapPlaceholderText}>Map View</Text>
          {currentLocation && (
            <Text style={styles.coordinatesText}>
              {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
            </Text>
          )}
        </View>
      </View>

      {/* Trip Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.tripRoute}>
          <View style={styles.routePoint}>
            <Ionicons name="location" size={20} color={colors.success} />
            <View style={styles.routeTextContainer}>
              <Text style={styles.routeLabel}>From</Text>
              <Text style={styles.routeAddress} numberOfLines={1}>
                {activeTrip.pickup?.address || 'Pickup'}
              </Text>
            </View>
          </View>
          <View style={styles.routeDivider} />
          <View style={styles.routePoint}>
            <Ionicons name="flag" size={20} color={colors.error} />
            <View style={styles.routeTextContainer}>
              <Text style={styles.routeLabel}>To</Text>
              <Text style={styles.routeAddress} numberOfLines={1}>
                {activeTrip.destination?.address || 'Destination'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.tripStats}>
          <View style={styles.statItem}>
            <Ionicons name="people" size={24} color={colors.primary} />
            <Text style={styles.statValue}>
              {activeTrip.totalSeats - activeTrip.availableSeats}
            </Text>
            <Text style={styles.statLabel}>Passengers</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="cash" size={24} color={colors.success} />
            <Text style={styles.statValue}>{activeTrip.fare}</Text>
            <Text style={styles.statLabel}>ILS/seat</Text>
          </View>
        </View>

        <View style={styles.trackingStatus}>
          <View style={[
            styles.trackingIndicator,
            { backgroundColor: isTracking ? colors.success : colors.textMuted }
          ]} />
          <Text style={styles.trackingText}>
            {isTracking ? 'Location tracking active' : 'Tracking paused'}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          {!isTracking ? (
            <Pressable 
              style={[styles.actionButton, styles.primaryButton]}
              onPress={startTracking}
            >
              <Ionicons name="navigate" size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Start Tracking</Text>
            </Pressable>
          ) : (
            <Pressable 
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={stopTracking}
            >
              <Ionicons name="pause" size={20} color={colors.text} />
              <Text style={styles.secondaryButtonText}>Pause Tracking</Text>
            </Pressable>
          )}

          <Pressable 
            style={[styles.actionButton, styles.completeButton]}
            onPress={handleCompleteTrip}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Complete Trip</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: Spacing.lg,
  },
  emptySubtitle: {
    fontSize: Fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  goToTripsButton: {
    marginTop: Spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  goToTripsText: {
    color: '#fff',
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholderText: {
    fontSize: Fonts.sizes.lg,
    color: colors.textMuted,
    marginTop: Spacing.sm,
  },
  coordinatesText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: Spacing.sm,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  tripRoute: {
    marginBottom: Spacing.lg,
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
    height: 16,
    backgroundColor: colors.border,
    marginLeft: 9,
    marginVertical: 4,
  },
  tripStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    marginBottom: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: Spacing.xs,
  },
  statLabel: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  trackingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  trackingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  trackingText: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
  },
  actionButtons: {
    gap: Spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surfaceVariant,
  },
  completeButton: {
    backgroundColor: colors.success,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
  },
});

