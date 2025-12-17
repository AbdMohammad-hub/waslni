package com.waselni.backend.modules.trips.dto;

import com.waselni.backend.modules.trips.model.Trip;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class TripResponse {
    private String id;
    private String driverId;
    private String companyId;
    private DriverInfo driver;
    private Trip.Location pickup;
    private Trip.Location destination;
    private Instant pickupTime;
    private Double fare;
    private Integer totalSeats;
    private Integer availableSeats;
    private String status;
    private String notes;
    private Instant createdAt;
    private Instant startedAt;
    private Instant completedAt;

    @Data
    @AllArgsConstructor
    @Builder
    public static class DriverInfo {
        private String name;
        private String phone;
        private String carModel;
        private String carColor;
        private String plateNumber;
        private Double rating;
    }
}

