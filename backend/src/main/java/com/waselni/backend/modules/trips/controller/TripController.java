package com.waselni.backend.modules.trips.controller;

import com.waselni.backend.modules.trips.dto.*;
import com.waselni.backend.modules.trips.service.TripService;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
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
public class TripController {

    private final TripService tripService;
    private final UserRepository userRepository;

    // Driver endpoints
    @PostMapping("/driver/trips")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<TripResponse> createTrip(
            Authentication auth,
            @Valid @RequestBody CreateTripRequest request
    ) {
        return ResponseEntity.ok(tripService.createTrip(auth.getName(), request));
    }

    @PutMapping("/driver/trips/{tripId}")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<TripResponse> updateTrip(
            Authentication auth,
            @PathVariable String tripId,
            @Valid @RequestBody UpdateTripRequest request
    ) {
        return ResponseEntity.ok(tripService.updateTrip(auth.getName(), tripId, request));
    }

    @PostMapping("/driver/trips/{tripId}/cancel")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<Map<String, String>> cancelTrip(
            Authentication auth,
            @PathVariable String tripId
    ) {
        tripService.cancelTrip(auth.getName(), tripId);
        return ResponseEntity.ok(Map.of("message", "Trip cancelled"));
    }

    @PostMapping("/driver/trips/{tripId}/start")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<TripResponse> startTrip(
            Authentication auth,
            @PathVariable String tripId
    ) {
        return ResponseEntity.ok(tripService.startTrip(auth.getName(), tripId));
    }

    @PostMapping("/driver/trips/{tripId}/complete")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<TripResponse> completeTrip(
            Authentication auth,
            @PathVariable String tripId
    ) {
        return ResponseEntity.ok(tripService.completeTrip(auth.getName(), tripId));
    }

    @GetMapping("/driver/trips")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<TripResponse>> getDriverTrips(Authentication auth) {
        return ResponseEntity.ok(tripService.getDriverTrips(auth.getName()));
    }

    // Passenger endpoints - search trips
    @PostMapping("/trips/search")
    public ResponseEntity<List<TripResponse>> searchTrips(@RequestBody TripSearchRequest request) {
        return ResponseEntity.ok(tripService.searchTrips(request));
    }

    @GetMapping("/trips/{tripId}")
    public ResponseEntity<TripResponse> getTripById(@PathVariable String tripId) {
        return ResponseEntity.ok(tripService.getTripById(tripId));
    }

    // Company admin endpoints
    @GetMapping("/company/trips")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<List<TripResponse>> getCompanyTrips(Authentication auth) {
        User adminUser = userRepository.findById(auth.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(tripService.getCompanyTrips(adminUser.getCompanyId()));
    }
}

