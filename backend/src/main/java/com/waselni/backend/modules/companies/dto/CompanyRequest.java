package com.waselni.backend.modules.companies.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompanyRequest {
    @NotBlank(message = "Company name is required")
    private String name;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "Phone is required")
    private String phone;

    @Email(message = "Invalid email format")
    private String email;

    // Admin details for creating company admin account
    @NotBlank(message = "Admin name is required")
    private String adminName;

    @NotBlank(message = "Admin phone is required")
    private String adminPhone;
}

