package com.waselni.backend.modules.bookings.dto;

import com.waselni.backend.modules.trips.dto.TripResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class BookingResponse {
    private String id;
    private String tripId;
    private String passengerId;
    private String passengerName;
    private String passengerPhone;
    private Integer seatsBooked;
    private String status;
    private String paymentId;
    private TripResponse trip;
    private Instant createdAt;
    private Instant confirmedAt;
    private Instant cancelledAt;
}

