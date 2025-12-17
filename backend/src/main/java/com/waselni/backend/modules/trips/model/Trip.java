package com.waselni.backend.modules.trips.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "trips")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Trip {

    @Id
    private String id;

    @Indexed
    private String driverId;  // Reference to drivers._id

    private String companyId;  // Reference to companies._id

    private Location pickup;
    private Location destination;

    @Indexed
    private Instant pickupTime;

    private Double fare;

    private Integer totalSeats;

    private Integer availableSeats;

    @Builder.Default
    private TripStatus status = TripStatus.SCHEDULED;

    private String notes;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant startedAt;
    private Instant completedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Location {
        private Double latitude;
        private Double longitude;
        private String address;
        private String landmark;  // Optional landmark for easier identification
    }

    public enum TripStatus {
        SCHEDULED,   // Trip created, waiting for pickup time
        ACTIVE,      // Trip started, driver on the way
        COMPLETED,   // Trip finished
        CANCELLED    // Trip cancelled
    }
}

