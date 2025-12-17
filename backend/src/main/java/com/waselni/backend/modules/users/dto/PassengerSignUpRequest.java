package com.waselni.backend.modules.users.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PassengerSignUpRequest {

    @NotBlank
    @Size(min = 2, max = 60)
    private String name;

    /**
     * Palestinian phone numbers vary; for now we validate basic digits.
     * You can tighten this later to your exact local format.
     */
    @NotBlank
    @Pattern(regexp = "^[0-9+]{9,15}$", message = "Phone must be 9-15 digits (can include +)")
    private String phone;

    /**
     * TEMP (until OTP): password is required.
     * Later we will remove password from signup and use OTP instead.
     */
    @NotBlank
    @Size(min = 6, max = 100)
    private String password;
}
