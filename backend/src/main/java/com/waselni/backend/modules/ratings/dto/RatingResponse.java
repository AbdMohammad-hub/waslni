package com.waselni.backend.modules.ratings.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class RatingResponse {
    private String id;
    private String passengerId;
    private String passengerName;
    private String driverId;
    private String driverName;
    private String tripId;
    private Integer score;
    private String comment;
    private Instant createdAt;
}

