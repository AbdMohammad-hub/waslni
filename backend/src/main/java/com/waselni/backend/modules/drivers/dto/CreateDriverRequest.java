package com.waselni.backend.modules.drivers.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class CreateDriverRequest {
    @NotBlank(message = "Driver name is required")
    private String name;

    @NotBlank(message = "Phone is required")
    private String phone;

    @NotBlank(message = "License number is required")
    private String licenseNumber;

    // Car details
    @NotBlank(message = "Car model is required")
    private String carModel;

    @NotBlank(message = "Car color is required")
    private String carColor;

    @NotBlank(message = "Plate number is required")
    private String plateNumber;

    @NotNull(message = "Car year is required")
    @Positive
    private Integer carYear;

    @NotNull(message = "Number of seats is required")
    @Positive
    private Integer seats;
}

