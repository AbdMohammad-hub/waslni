package com.waselni.backend.modules.trips.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.Instant;

@Data
public class UpdateTripRequest {
    // Pickup location (optional updates)
    private Double pickupLatitude;
    private Double pickupLongitude;
    private String pickupAddress;
    private String pickupLandmark;

    // Destination location (optional updates)
    private Double destinationLatitude;
    private Double destinationLongitude;
    private String destinationAddress;
    private String destinationLandmark;

    // Trip details (optional updates)
    @Future(message = "Pickup time must be in the future")
    private Instant pickupTime;

    @Positive(message = "Fare must be positive")
    private Double fare;

    @Positive(message = "Seats must be positive")
    private Integer seats;

    private String notes;
}

