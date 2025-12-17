package com.waselni.backend.modules.trips.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.Instant;

@Data
public class CreateTripRequest {
    // Pickup location
    @NotNull(message = "Pickup latitude is required")
    private Double pickupLatitude;

    @NotNull(message = "Pickup longitude is required")
    private Double pickupLongitude;

    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    private String pickupLandmark;

    // Destination location
    @NotNull(message = "Destination latitude is required")
    private Double destinationLatitude;

    @NotNull(message = "Destination longitude is required")
    private Double destinationLongitude;

    @NotBlank(message = "Destination address is required")
    private String destinationAddress;

    private String destinationLandmark;

    // Trip details
    @NotNull(message = "Pickup time is required")
    @Future(message = "Pickup time must be in the future")
    private Instant pickupTime;

    @NotNull(message = "Fare is required")
    @Positive(message = "Fare must be positive")
    private Double fare;

    @NotNull(message = "Number of seats is required")
    @Positive(message = "Seats must be positive")
    private Integer seats;

    private String notes;
}

