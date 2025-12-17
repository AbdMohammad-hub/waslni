package com.waselni.backend.modules.ratings.controller;

import com.waselni.backend.modules.ratings.dto.CreateRatingRequest;
import com.waselni.backend.modules.ratings.dto.RatingResponse;
import com.waselni.backend.modules.ratings.service.RatingService;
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
public class RatingController {

    private final RatingService ratingService;
    private final UserRepository userRepository;

    @PostMapping("/ratings")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<RatingResponse> createRating(
            Authentication auth,
            @Valid @RequestBody CreateRatingRequest request
    ) {
        return ResponseEntity.ok(ratingService.createRating(auth.getName(), request));
    }

    @GetMapping("/ratings/my")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<List<RatingResponse>> getMyRatings(Authentication auth) {
        return ResponseEntity.ok(ratingService.getPassengerRatings(auth.getName()));
    }

    @GetMapping("/drivers/{driverId}/ratings")
    public ResponseEntity<List<RatingResponse>> getDriverRatings(@PathVariable String driverId) {
        return ResponseEntity.ok(ratingService.getDriverRatings(driverId));
    }

    @GetMapping("/drivers/{driverId}/rating-average")
    public ResponseEntity<Map<String, Object>> getDriverAverageRating(@PathVariable String driverId) {
        Double avg = ratingService.getDriverAverageRating(driverId);
        return ResponseEntity.ok(Map.of("driverId", driverId, "averageRating", avg != null ? avg : 0));
    }

    // Company admin endpoint
    @GetMapping("/company/ratings")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<List<RatingResponse>> getCompanyRatings(Authentication auth) {
        User adminUser = userRepository.findById(auth.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(ratingService.getCompanyDriverRatings(adminUser.getCompanyId()));
    }
}

