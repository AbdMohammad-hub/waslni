package com.waselni.backend.modules.users.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PassengerSignUpResponse {
    private String id;
    private String name;
    private String phone;
    private String role;
}
