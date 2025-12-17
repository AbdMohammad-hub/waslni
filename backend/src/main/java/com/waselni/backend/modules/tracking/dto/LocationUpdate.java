package com.waselni.backend.modules.tracking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LocationUpdate {
    private String tripId;
    private String driverId;
    private Double latitude;
    private Double longitude;
    private Double speed;
    private Double heading;
    private Instant timestamp;
}

