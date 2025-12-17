package com.waselni.backend.modules.trips.service;

import com.waselni.backend.modules.drivers.model.Driver;
import com.waselni.backend.modules.drivers.repository.DriverRepository;
import com.waselni.backend.modules.trips.dto.*;
import com.waselni.backend.modules.trips.model.Trip;
import com.waselni.backend.modules.trips.repository.TripRepository;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final DriverRepository driverRepository;
    private final UserRepository userRepository;

    public TripResponse createTrip(String driverUserId, CreateTripRequest request) {
        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        if (driver.getVerificationStatus() != Driver.VerificationStatus.APPROVED) {
            throw new IllegalStateException("Driver is not approved to create trips");
        }

        Trip trip = Trip.builder()
                .driverId(driver.getId())
                .companyId(driver.getCompanyId())
                .pickup(Trip.Location.builder()
                        .latitude(request.getPickupLatitude())
                        .longitude(request.getPickupLongitude())
                        .address(request.getPickupAddress())
                        .landmark(request.getPickupLandmark())
                        .build())
                .destination(Trip.Location.builder()
                        .latitude(request.getDestinationLatitude())
                        .longitude(request.getDestinationLongitude())
                        .address(request.getDestinationAddress())
                        .landmark(request.getDestinationLandmark())
                        .build())
                .pickupTime(request.getPickupTime())
                .fare(request.getFare())
                .totalSeats(request.getSeats())
                .availableSeats(request.getSeats())
                .notes(request.getNotes())
                .status(Trip.TripStatus.SCHEDULED)
                .build();

        Trip saved = tripRepository.save(trip);
        return toResponse(saved);
    }

    public TripResponse updateTrip(String driverUserId, String tripId, UpdateTripRequest request) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        if (!trip.getDriverId().equals(driver.getId())) {
            throw new IllegalStateException("You can only update your own trips");
        }

        if (trip.getStatus() != Trip.TripStatus.SCHEDULED) {
            throw new IllegalStateException("Can only update scheduled trips");
        }

        // Update fields if provided
        if (request.getPickupLatitude() != null || request.getPickupLongitude() != null ||
            request.getPickupAddress() != null) {
            Trip.Location pickup = trip.getPickup();
            if (request.getPickupLatitude() != null) pickup.setLatitude(request.getPickupLatitude());
            if (request.getPickupLongitude() != null) pickup.setLongitude(request.getPickupLongitude());
            if (request.getPickupAddress() != null) pickup.setAddress(request.getPickupAddress());
            if (request.getPickupLandmark() != null) pickup.setLandmark(request.getPickupLandmark());
        }

        if (request.getDestinationLatitude() != null || request.getDestinationLongitude() != null ||
            request.getDestinationAddress() != null) {
            Trip.Location destination = trip.getDestination();
            if (request.getDestinationLatitude() != null) destination.setLatitude(request.getDestinationLatitude());
            if (request.getDestinationLongitude() != null) destination.setLongitude(request.getDestinationLongitude());
            if (request.getDestinationAddress() != null) destination.setAddress(request.getDestinationAddress());
            if (request.getDestinationLandmark() != null) destination.setLandmark(request.getDestinationLandmark());
        }

        if (request.getPickupTime() != null) trip.setPickupTime(request.getPickupTime());
        if (request.getFare() != null) trip.setFare(request.getFare());
        if (request.getSeats() != null) {
            int bookedSeats = trip.getTotalSeats() - trip.getAvailableSeats();
            if (request.getSeats() < bookedSeats) {
                throw new IllegalStateException("Cannot reduce seats below booked count");
            }
            trip.setTotalSeats(request.getSeats());
            trip.setAvailableSeats(request.getSeats() - bookedSeats);
        }
        if (request.getNotes() != null) trip.setNotes(request.getNotes());

        return toResponse(tripRepository.save(trip));
    }

    public void cancelTrip(String driverUserId, String tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        if (!trip.getDriverId().equals(driver.getId())) {
            throw new IllegalStateException("You can only cancel your own trips");
        }

        if (trip.getStatus() != Trip.TripStatus.SCHEDULED) {
            throw new IllegalStateException("Can only cancel scheduled trips");
        }

        trip.setStatus(Trip.TripStatus.CANCELLED);
        tripRepository.save(trip);

        // TODO: Notify all booked passengers
    }

    public TripResponse startTrip(String driverUserId, String tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        if (!trip.getDriverId().equals(driver.getId())) {
            throw new IllegalStateException("You can only start your own trips");
        }

        if (trip.getStatus() != Trip.TripStatus.SCHEDULED) {
            throw new IllegalStateException("Can only start scheduled trips");
        }

        trip.setStatus(Trip.TripStatus.ACTIVE);
        trip.setStartedAt(Instant.now());
        
        return toResponse(tripRepository.save(trip));
    }

    public TripResponse completeTrip(String driverUserId, String tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        if (!trip.getDriverId().equals(driver.getId())) {
            throw new IllegalStateException("You can only complete your own trips");
        }

        if (trip.getStatus() != Trip.TripStatus.ACTIVE) {
            throw new IllegalStateException("Can only complete active trips");
        }

        trip.setStatus(Trip.TripStatus.COMPLETED);
        trip.setCompletedAt(Instant.now());
        
        return toResponse(tripRepository.save(trip));
    }

    public List<TripResponse> getDriverTrips(String driverUserId) {
        Driver driver = driverRepository.findByUserId(driverUserId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        return tripRepository.findByDriverId(driver.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<TripResponse> searchTrips(TripSearchRequest request) {
        Instant fromTime = request.getFromTime() != null ? request.getFromTime() : Instant.now();
        
        List<Trip> trips = tripRepository.findAvailableTrips(fromTime);

        return trips.stream()
                .filter(trip -> {
                    // Filter by seats needed
                    if (request.getSeatsNeeded() != null && trip.getAvailableSeats() < request.getSeatsNeeded()) {
                        return false;
                    }
                    // Filter by fare range
                    if (request.getMinFare() != null && trip.getFare() < request.getMinFare()) {
                        return false;
                    }
                    if (request.getMaxFare() != null && trip.getFare() > request.getMaxFare()) {
                        return false;
                    }
                    // Filter by time range
                    if (request.getToTime() != null && trip.getPickupTime().isAfter(request.getToTime())) {
                        return false;
                    }
                    // Filter by pickup location (simple distance check)
                    if (request.getPickupLatitude() != null && request.getPickupLongitude() != null) {
                        double distance = calculateDistance(
                                request.getPickupLatitude(), request.getPickupLongitude(),
                                trip.getPickup().getLatitude(), trip.getPickup().getLongitude()
                        );
                        double radius = request.getPickupRadius() != null ? request.getPickupRadius() : 5.0;
                        if (distance > radius) {
                            return false;
                        }
                    }
                    // Filter by destination location
                    if (request.getDestinationLatitude() != null && request.getDestinationLongitude() != null) {
                        double distance = calculateDistance(
                                request.getDestinationLatitude(), request.getDestinationLongitude(),
                                trip.getDestination().getLatitude(), trip.getDestination().getLongitude()
                        );
                        double radius = request.getDestinationRadius() != null ? request.getDestinationRadius() : 5.0;
                        if (distance > radius) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public TripResponse getTripById(String tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));
        return toResponse(trip);
    }

    public List<TripResponse> getCompanyTrips(String companyId) {
        return tripRepository.findByCompanyId(companyId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Haversine formula for distance calculation in km
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth's radius in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private TripResponse toResponse(Trip trip) {
        TripResponse.DriverInfo driverInfo = null;
        
        Driver driver = driverRepository.findById(trip.getDriverId()).orElse(null);
        if (driver != null) {
            User user = userRepository.findById(driver.getUserId()).orElse(null);
            if (user != null) {
                driverInfo = TripResponse.DriverInfo.builder()
                        .name(user.getName())
                        .phone(user.getPhone())
                        .carModel(driver.getCar() != null ? driver.getCar().getModel() : null)
                        .carColor(driver.getCar() != null ? driver.getCar().getColor() : null)
                        .plateNumber(driver.getCar() != null ? driver.getCar().getPlateNumber() : null)
                        .build();
            }
        }

        return TripResponse.builder()
                .id(trip.getId())
                .driverId(trip.getDriverId())
                .companyId(trip.getCompanyId())
                .driver(driverInfo)
                .pickup(trip.getPickup())
                .destination(trip.getDestination())
                .pickupTime(trip.getPickupTime())
                .fare(trip.getFare())
                .totalSeats(trip.getTotalSeats())
                .availableSeats(trip.getAvailableSeats())
                .status(trip.getStatus().name())
                .notes(trip.getNotes())
                .createdAt(trip.getCreatedAt())
                .startedAt(trip.getStartedAt())
                .completedAt(trip.getCompletedAt())
                .build();
    }
}

