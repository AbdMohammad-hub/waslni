package com.waselni.backend.modules.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String userId;
    private String name;
    private String phone;
    private String role;
    private boolean requiresPasswordChange;
}

