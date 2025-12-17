package com.waselni.backend.modules.bookings.controller;

import com.waselni.backend.modules.bookings.dto.BookingResponse;
import com.waselni.backend.modules.bookings.dto.CreateBookingRequest;
import com.waselni.backend.modules.bookings.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    // Passenger endpoints
    @PostMapping("/bookings")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<BookingResponse> createBooking(
            Authentication auth,
            @Valid @RequestBody CreateBookingRequest request
    ) {
        return ResponseEntity.ok(bookingService.createBooking(auth.getName(), request));
    }

    @PostMapping("/bookings/{bookingId}/cancel")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<Map<String, String>> cancelBooking(
            Authentication auth,
            @PathVariable String bookingId
    ) {
        bookingService.cancelBooking(auth.getName(), bookingId);
        return ResponseEntity.ok(Map.of("message", "Booking cancelled"));
    }

    @GetMapping("/bookings")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication auth) {
        return ResponseEntity.ok(bookingService.getPassengerBookings(auth.getName()));
    }

    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<BookingResponse> getBookingById(@PathVariable String bookingId) {
        return ResponseEntity.ok(bookingService.getBookingById(bookingId));
    }

    // Driver endpoint - view bookings for their trips
    @GetMapping("/driver/trips/{tripId}/bookings")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<BookingResponse>> getTripBookings(@PathVariable String tripId) {
        return ResponseEntity.ok(bookingService.getTripBookings(tripId));
    }
}

