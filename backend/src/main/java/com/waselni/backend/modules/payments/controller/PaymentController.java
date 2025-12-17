package com.waselni.backend.modules.payments.controller;

import com.waselni.backend.modules.payments.dto.CreatePaymentRequest;
import com.waselni.backend.modules.payments.dto.PaymentResponse;
import com.waselni.backend.modules.payments.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/payments")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<PaymentResponse> createPayment(
            Authentication auth,
            @Valid @RequestBody CreatePaymentRequest request
    ) {
        return ResponseEntity.ok(paymentService.createPayment(auth.getName(), request));
    }

    @GetMapping("/payments")
    @PreAuthorize("hasRole('PASSENGER')")
    public ResponseEntity<List<PaymentResponse>> getMyPayments(Authentication auth) {
        return ResponseEntity.ok(paymentService.getPassengerPayments(auth.getName()));
    }

    @GetMapping("/payments/{paymentId}")
    public ResponseEntity<PaymentResponse> getPaymentById(@PathVariable String paymentId) {
        return ResponseEntity.ok(paymentService.getPaymentById(paymentId));
    }

    @GetMapping("/payments/booking/{bookingId}")
    public ResponseEntity<PaymentResponse> getPaymentByBookingId(@PathVariable String bookingId) {
        return ResponseEntity.ok(paymentService.getPaymentByBookingId(bookingId));
    }

    // Driver confirms cash payment received
    @PostMapping("/driver/payments/booking/{bookingId}/confirm-cash")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<PaymentResponse> confirmCashPayment(@PathVariable String bookingId) {
        return ResponseEntity.ok(paymentService.confirmCashPayment(bookingId));
    }
}

