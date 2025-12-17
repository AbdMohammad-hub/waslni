package com.waselni.backend.modules.bookings.repository;

import com.waselni.backend.modules.bookings.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends MongoRepository<Booking, String> {
    List<Booking> findByPassengerId(String passengerId);
    List<Booking> findByTripId(String tripId);
    List<Booking> findByTripIdAndStatus(String tripId, Booking.BookingStatus status);
    Optional<Booking> findByTripIdAndPassengerId(String tripId, String passengerId);
    boolean existsByTripIdAndPassengerIdAndStatusNot(String tripId, String passengerId, Booking.BookingStatus status);
    List<Booking> findByPassengerIdAndStatus(String passengerId, Booking.BookingStatus status);
}

