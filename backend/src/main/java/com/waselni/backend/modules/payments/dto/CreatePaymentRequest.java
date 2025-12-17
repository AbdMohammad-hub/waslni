package com.waselni.backend.modules.payments.dto;

import com.waselni.backend.modules.payments.model.Payment;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreatePaymentRequest {
    @NotBlank(message = "Booking ID is required")
    private String bookingId;

    @NotNull(message = "Payment method is required")
    private Payment.PaymentMethod method;

    // For online payments (visa/wallet)
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
    private String walletId;
}

