package com.waselni.backend.modules.bookings.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class CreateBookingRequest {
    @NotBlank(message = "Trip ID is required")
    private String tripId;

    @NotNull(message = "Number of seats is required")
    @Positive(message = "Seats must be positive")
    private Integer seats;
}

