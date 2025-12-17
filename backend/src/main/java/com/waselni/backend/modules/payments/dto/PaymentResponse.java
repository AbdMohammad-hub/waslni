package com.waselni.backend.modules.payments.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class PaymentResponse {
    private String id;
    private String bookingId;
    private String passengerId;
    private Double amount;
    private String method;
    private String status;
    private String transactionId;
    private String failureReason;
    private Instant createdAt;
    private Instant processedAt;
}

