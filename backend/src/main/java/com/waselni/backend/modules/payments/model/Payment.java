package com.waselni.backend.modules.payments.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    private String id;

    @Indexed
    private String bookingId;  // Reference to bookings._id

    private String passengerId;  // Reference to users._id

    private Double amount;

    private PaymentMethod method;

    @Builder.Default
    private PaymentStatus status = PaymentStatus.PENDING;

    private String transactionId;  // External payment gateway transaction ID

    private String failureReason;

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant processedAt;

    public enum PaymentMethod {
        CASH,
        VISA,
        WALLET
    }

    public enum PaymentStatus {
        PENDING,
        SUCCESS,
        FAILED,
        REFUNDED
    }
}

