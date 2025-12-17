package com.waselni.backend.modules.drivers.dto;

import com.waselni.backend.modules.drivers.model.Driver;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class DriverResponse {
    private String id;
    private String userId;
    private String companyId;
    private String name;
    private String phone;
    private String licenseNumber;
    private Driver.CarInfo car;
    private String verificationStatus;
    private boolean active;
    private Double currentLatitude;
    private Double currentLongitude;
    private Instant createdAt;
}

