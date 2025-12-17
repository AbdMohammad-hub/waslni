import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  Pressable, 
  StyleSheet, 
  useColorScheme,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { driverApi, ratingsApi } from '@/services/api';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function DriverProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const [driverProfile, setDriverProfile] = useState<any>(null);
  const [averageRating, setAverageRating] = useState<number | null>(null);

  useEffect(() => {
    fetchDriverProfile();
  }, []);

  const fetchDriverProfile = async () => {
    try {
      const [profileRes, ratingRes] = await Promise.all([
        driverApi.getProfile(),
        ratingsApi.getDriverAverage(user?.userId || ''),
      ]);
      setDriverProfile(profileRes.data);
      setAverageRating(ratingRes.data.averageRating);
    } catch (error) {
      console.error('Failed to fetch driver profile:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          }
        }
      ]
    );
  };

  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={48} color={colors.primary} />
        </View>
        <Text style={styles.name}>{user?.name || 'Driver'}</Text>
        <Text style={styles.phone}>{user?.phone || ''}</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={20} color={colors.warning} />
              <Text style={styles.ratingValue}>{averageRating?.toFixed(1) || '0.0'}</Text>
            </View>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {driverProfile?.verificationStatus || 'PENDING'}
            </Text>
            <Text style={styles.statLabel}>Status</Text>
          </View>
        </View>
      </View>

      {driverProfile?.car && (
        <View style={styles.carSection}>
          <Text style={styles.sectionTitle}>Vehicle Information</Text>
          <View style={styles.carCard}>
            <Ionicons name="car" size={48} color={colors.primary} />
            <View style={styles.carInfo}>
              <Text style={styles.carModel}>
                {driverProfile.car.color} {driverProfile.car.model}
              </Text>
              <Text style={styles.carDetails}>
                {driverProfile.car.year} • {driverProfile.car.seats} seats
              </Text>
              <View style={styles.plateContainer}>
                <Text style={styles.plateNumber}>{driverProfile.car.plateNumber}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={styles.menuContainer}>
        <Pressable style={styles.menuItem}>
          <Ionicons name="document-text" size={22} color={colors.text} />
          <Text style={styles.menuLabel}>License: {driverProfile?.licenseNumber || 'N/A'}</Text>
        </Pressable>
        <Pressable style={styles.menuItem}>
          <Ionicons name="star-outline" size={22} color={colors.text} />
          <Text style={styles.menuLabel}>My Reviews</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
        <Pressable style={styles.menuItem}>
          <Ionicons name="cash-outline" size={22} color={colors.text} />
          <Text style={styles.menuLabel}>Earnings</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
        <Pressable style={styles.menuItem}>
          <Ionicons name="settings-outline" size={22} color={colors.text} />
          <Text style={styles.menuLabel}>Settings</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
        <Pressable style={styles.menuItem}>
          <Ionicons name="help-circle-outline" size={22} color={colors.text} />
          <Text style={styles.menuLabel}>Help & Support</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={22} color={colors.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>

      <Text style={styles.version}>Waselni Driver v1.0.0</Text>
    </ScrollView>
  );
}

const createStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  name: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  phone: {
    fontSize: Fonts.sizes.md,
    color: colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  ratingValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
  },
  statValue: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: colors.success,
  },
  statLabel: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: Spacing.xs,
  },
  carSection: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: Spacing.md,
  },
  carCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  carInfo: {
    flex: 1,
  },
  carModel: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  carDetails: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: Spacing.xs,
  },
  plateContainer: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
  },
  plateNumber: {
    fontSize: Fonts.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    letterSpacing: 1,
  },
  menuContainer: {
    backgroundColor: colors.surface,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: Spacing.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    color: colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: colors.error + '10',
    borderRadius: BorderRadius.md,
  },
  logoutText: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: colors.error,
  },
  version: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: Fonts.sizes.sm,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
});

