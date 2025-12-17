package com.waselni.backend.modules.ratings.service;

import com.waselni.backend.modules.bookings.model.Booking;
import com.waselni.backend.modules.bookings.repository.BookingRepository;
import com.waselni.backend.modules.drivers.model.Driver;
import com.waselni.backend.modules.drivers.repository.DriverRepository;
import com.waselni.backend.modules.ratings.dto.CreateRatingRequest;
import com.waselni.backend.modules.ratings.dto.RatingResponse;
import com.waselni.backend.modules.ratings.model.Rating;
import com.waselni.backend.modules.ratings.repository.RatingRepository;
import com.waselni.backend.modules.trips.model.Trip;
import com.waselni.backend.modules.trips.repository.TripRepository;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final RatingRepository ratingRepository;
    private final TripRepository tripRepository;
    private final BookingRepository bookingRepository;
    private final DriverRepository driverRepository;
    private final UserRepository userRepository;

    public RatingResponse createRating(String passengerId, CreateRatingRequest request) {
        // Validate trip exists
        Trip trip = tripRepository.findById(request.getTripId())
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        // Validate trip is completed
        if (trip.getStatus() != Trip.TripStatus.COMPLETED) {
            throw new IllegalStateException("Can only rate completed trips");
        }

        // Validate passenger had a booking for this trip
        Booking booking = bookingRepository.findByTripIdAndPassengerId(request.getTripId(), passengerId)
                .orElseThrow(() -> new IllegalStateException("You did not have a booking for this trip"));

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new IllegalStateException("Cannot rate a cancelled booking");
        }

        // Check if already rated
        if (ratingRepository.existsByTripIdAndPassengerId(request.getTripId(), passengerId)) {
            throw new IllegalStateException("You have already rated this trip");
        }

        Rating rating = Rating.builder()
                .passengerId(passengerId)
                .driverId(trip.getDriverId())
                .tripId(request.getTripId())
                .score(request.getScore())
                .comment(request.getComment())
                .build();

        Rating saved = ratingRepository.save(rating);
        return toResponse(saved);
    }

    public List<RatingResponse> getDriverRatings(String driverId) {
        return ratingRepository.findByDriverId(driverId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<RatingResponse> getPassengerRatings(String passengerId) {
        return ratingRepository.findByPassengerId(passengerId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public Double getDriverAverageRating(String driverId) {
        Double avg = ratingRepository.getAverageRatingForDriver(driverId);
        return avg != null ? Math.round(avg * 10.0) / 10.0 : null;
    }

    public List<RatingResponse> getCompanyDriverRatings(String companyId) {
        List<Driver> companyDrivers = driverRepository.findByCompanyId(companyId);
        
        return companyDrivers.stream()
                .flatMap(driver -> ratingRepository.findByDriverId(driver.getId()).stream())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private RatingResponse toResponse(Rating rating) {
        User passenger = userRepository.findById(rating.getPassengerId()).orElse(null);
        
        String driverName = null;
        Driver driver = driverRepository.findById(rating.getDriverId()).orElse(null);
        if (driver != null) {
            User driverUser = userRepository.findById(driver.getUserId()).orElse(null);
            if (driverUser != null) {
                driverName = driverUser.getName();
            }
        }

        return RatingResponse.builder()
                .id(rating.getId())
                .passengerId(rating.getPassengerId())
                .passengerName(passenger != null ? passenger.getName() : null)
                .driverId(rating.getDriverId())
                .driverName(driverName)
                .tripId(rating.getTripId())
                .score(rating.getScore())
                .comment(rating.getComment())
                .createdAt(rating.getCreatedAt())
                .build();
    }
}

