package com.waselni.backend.modules.companies.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class CompanyResponse {
    private String id;
    private String name;
    private String address;
    private String phone;
    private String email;
    private String adminUserId;
    private boolean active;
    private Instant createdAt;
}

