package com.waselni.backend.modules.drivers.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "drivers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Driver {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;  // Reference to users._id

    private String companyId;  // Reference to companies._id

    private String licenseNumber;

    private CarInfo car;

    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    @Builder.Default
    private boolean active = true;

    private Double currentLatitude;
    private Double currentLongitude;

    @Builder.Default
    private Instant createdAt = Instant.now();

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CarInfo {
        private String model;
        private String color;
        private String plateNumber;
        private Integer year;
        private Integer seats;
    }

    public enum VerificationStatus {
        PENDING,
        APPROVED,
        REJECTED
    }
}

