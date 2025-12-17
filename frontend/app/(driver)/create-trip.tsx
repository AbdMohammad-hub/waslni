import { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  StyleSheet, 
  useColorScheme,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { Colors, Spacing, BorderRadius, Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function CreateTripScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { createTrip, isLoading } = useTripStore();

  // Form state
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupLatitude, setPickupLatitude] = useState('');
  const [pickupLongitude, setPickupLongitude] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [destinationLatitude, setDestinationLatitude] = useState('');
  const [destinationLongitude, setDestinationLongitude] = useState('');
  const [fare, setFare] = useState('');
  const [seats, setSeats] = useState('4');
  const [notes, setNotes] = useState('');
  
  // Date/time picker simulation
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupTime, setPickupTime] = useState('08:00');

  const handleCreateTrip = async () => {
    if (!pickupAddress || !destinationAddress || !fare || !seats) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const pickupDateTime = new Date(`${pickupDate}T${pickupTime}:00`);
    
    if (pickupDateTime <= new Date()) {
      Alert.alert('Error', 'Pickup time must be in the future');
      return;
    }

    try {
      await createTrip({
        pickupLatitude: parseFloat(pickupLatitude) || 31.9522, // Default to a location
        pickupLongitude: parseFloat(pickupLongitude) || 35.2332,
        pickupAddress,
        destinationLatitude: parseFloat(destinationLatitude) || 31.9022,
        destinationLongitude: parseFloat(destinationLongitude) || 35.2032,
        destinationAddress,
        pickupTime: pickupDateTime.toISOString(),
        fare: parseFloat(fare),
        seats: parseInt(seats),
        notes,
      });

      Alert.alert('Success', 'Trip created successfully', [
        { text: 'OK', onPress: () => router.push('/(driver)') }
      ]);
    } catch (e) {
      // Error handled by store
    }
  };

  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="location" size={24} color={colors.success} />
          <Text style={styles.sectionTitle}>Pickup Location</Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Pickup Address *"
            placeholderTextColor={colors.textMuted}
            value={pickupAddress}
            onChangeText={setPickupAddress}
          />
        </View>
        <View style={styles.coordinatesRow}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Latitude"
            placeholderTextColor={colors.textMuted}
            value={pickupLatitude}
            onChangeText={setPickupLatitude}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Longitude"
            placeholderTextColor={colors.textMuted}
            value={pickupLongitude}
            onChangeText={setPickupLongitude}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flag" size={24} color={colors.error} />
          <Text style={styles.sectionTitle}>Destination</Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Destination Address *"
            placeholderTextColor={colors.textMuted}
            value={destinationAddress}
            onChangeText={setDestinationAddress}
          />
        </View>
        <View style={styles.coordinatesRow}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Latitude"
            placeholderTextColor={colors.textMuted}
            value={destinationLatitude}
            onChangeText={setDestinationLatitude}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Longitude"
            placeholderTextColor={colors.textMuted}
            value={destinationLongitude}
            onChangeText={setDestinationLongitude}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="time" size={24} color={colors.info} />
          <Text style={styles.sectionTitle}>Schedule</Text>
        </View>
        <View style={styles.coordinatesRow}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Date (YYYY-MM-DD)"
            placeholderTextColor={colors.textMuted}
            value={pickupDate}
            onChangeText={setPickupDate}
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Time (HH:MM)"
            placeholderTextColor={colors.textMuted}
            value={pickupTime}
            onChangeText={setPickupTime}
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="settings" size={24} color={colors.secondary} />
          <Text style={styles.sectionTitle}>Trip Details</Text>
        </View>
        <View style={styles.coordinatesRow}>
          <View style={[styles.inputContainer, styles.halfInput]}>
            <Text style={styles.inputLabel}>Fare (ILS) *</Text>
            <TextInput
              style={styles.input}
              placeholder="10"
              placeholderTextColor={colors.textMuted}
              value={fare}
              onChangeText={setFare}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={[styles.inputContainer, styles.halfInput]}>
            <Text style={styles.inputLabel}>Seats *</Text>
            <TextInput
              style={styles.input}
              placeholder="4"
              placeholderTextColor={colors.textMuted}
              value={seats}
              onChangeText={setSeats}
              keyboardType="number-pad"
            />
          </View>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Notes (optional)"
            placeholderTextColor={colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      <Pressable 
        style={[styles.createButton, isLoading && styles.buttonDisabled]}
        onPress={handleCreateTrip}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="add-circle" size={24} color="#fff" />
            <Text style={styles.createButtonText}>Create Trip</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const createStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    backgroundColor: colors.surface,
    marginTop: Spacing.md,
    padding: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  inputContainer: {
    marginBottom: Spacing.sm,
  },
  inputLabel: {
    fontSize: Fonts.sizes.sm,
    color: colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    fontSize: Fonts.sizes.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  coordinatesRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: colors.primary,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  createButtonText: {
    color: '#fff',
    fontSize: Fonts.sizes.lg,
    fontWeight: '600',
  },
});

