package com.waselni.backend.modules.bookings.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    private String id;

    @Indexed
    private String tripId;  // Reference to trips._id

    @Indexed
    private String passengerId;  // Reference to users._id

    private Integer seatsBooked;

    @Builder.Default
    private BookingStatus status = BookingStatus.PENDING;

    private String paymentId;  // Reference to payments._id

    @Builder.Default
    private Instant createdAt = Instant.now();

    private Instant confirmedAt;
    private Instant cancelledAt;

    public enum BookingStatus {
        PENDING,     // Booking created, awaiting confirmation
        CONFIRMED,   // Booking confirmed
        CANCELLED,   // Booking cancelled
        PAID,        // Payment completed
        COMPLETED    // Trip completed
    }
}

