package com.waselni.backend.modules.trips.dto;

import lombok.Data;

import java.time.Instant;

@Data
public class TripSearchRequest {
    // Search by pickup area
    private Double pickupLatitude;
    private Double pickupLongitude;
    private Double pickupRadius;  // in kilometers

    // Search by destination area
    private Double destinationLatitude;
    private Double destinationLongitude;
    private Double destinationRadius;  // in kilometers

    // Time range
    private Instant fromTime;
    private Instant toTime;

    // Price range
    private Double minFare;
    private Double maxFare;

    // Seats needed
    private Integer seatsNeeded;
}

