package com.waselni.backend.modules.bookings.service;

import com.waselni.backend.modules.bookings.dto.BookingResponse;
import com.waselni.backend.modules.bookings.dto.CreateBookingRequest;
import com.waselni.backend.modules.bookings.model.Booking;
import com.waselni.backend.modules.bookings.repository.BookingRepository;
import com.waselni.backend.modules.trips.dto.TripResponse;
import com.waselni.backend.modules.trips.model.Trip;
import com.waselni.backend.modules.trips.repository.TripRepository;
import com.waselni.backend.modules.trips.service.TripService;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final TripService tripService;

    @Transactional
    public BookingResponse createBooking(String passengerId, CreateBookingRequest request) {
        Trip trip = tripRepository.findById(request.getTripId())
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        // Validate trip status
        if (trip.getStatus() != Trip.TripStatus.SCHEDULED) {
            throw new IllegalStateException("Can only book scheduled trips");
        }

        // Check if passenger already has a booking for this trip
        if (bookingRepository.existsByTripIdAndPassengerIdAndStatusNot(
                request.getTripId(), passengerId, Booking.BookingStatus.CANCELLED)) {
            throw new IllegalStateException("You already have a booking for this trip");
        }

        // Check seat availability
        if (trip.getAvailableSeats() < request.getSeats()) {
            throw new IllegalStateException("Not enough seats available");
        }

        // Create booking
        Booking booking = Booking.builder()
                .tripId(request.getTripId())
                .passengerId(passengerId)
                .seatsBooked(request.getSeats())
                .status(Booking.BookingStatus.CONFIRMED)
                .confirmedAt(Instant.now())
                .build();

        Booking saved = bookingRepository.save(booking);

        // Update available seats
        trip.setAvailableSeats(trip.getAvailableSeats() - request.getSeats());
        tripRepository.save(trip);

        return toResponse(saved);
    }

    @Transactional
    public void cancelBooking(String passengerId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (!booking.getPassengerId().equals(passengerId)) {
            throw new IllegalStateException("You can only cancel your own bookings");
        }

        Trip trip = tripRepository.findById(booking.getTripId())
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        // Can only cancel before trip starts
        if (trip.getStatus() != Trip.TripStatus.SCHEDULED) {
            throw new IllegalStateException("Cannot cancel booking for a trip that has started");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new IllegalStateException("Booking already cancelled");
        }

        // Update booking status
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        booking.setCancelledAt(Instant.now());
        bookingRepository.save(booking);

        // Restore available seats
        trip.setAvailableSeats(trip.getAvailableSeats() + booking.getSeatsBooked());
        tripRepository.save(trip);
    }

    public List<BookingResponse> getPassengerBookings(String passengerId) {
        return bookingRepository.findByPassengerId(passengerId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getTripBookings(String tripId) {
        return bookingRepository.findByTripId(tripId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        return toResponse(booking);
    }

    public void updateBookingStatus(String bookingId, Booking.BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        booking.setStatus(status);
        bookingRepository.save(booking);
    }

    public void markTripBookingsAsCompleted(String tripId) {
        List<Booking> bookings = bookingRepository.findByTripIdAndStatus(tripId, Booking.BookingStatus.PAID);
        bookings.addAll(bookingRepository.findByTripIdAndStatus(tripId, Booking.BookingStatus.CONFIRMED));
        
        for (Booking booking : bookings) {
            booking.setStatus(Booking.BookingStatus.COMPLETED);
            bookingRepository.save(booking);
        }
    }

    private BookingResponse toResponse(Booking booking) {
        User passenger = userRepository.findById(booking.getPassengerId()).orElse(null);
        TripResponse trip = null;
        try {
            trip = tripService.getTripById(booking.getTripId());
        } catch (Exception ignored) {}

        return BookingResponse.builder()
                .id(booking.getId())
                .tripId(booking.getTripId())
                .passengerId(booking.getPassengerId())
                .passengerName(passenger != null ? passenger.getName() : null)
                .passengerPhone(passenger != null ? passenger.getPhone() : null)
                .seatsBooked(booking.getSeatsBooked())
                .status(booking.getStatus().name())
                .paymentId(booking.getPaymentId())
                .trip(trip)
                .createdAt(booking.getCreatedAt())
                .confirmedAt(booking.getConfirmedAt())
                .cancelledAt(booking.getCancelledAt())
                .build();
    }
}

