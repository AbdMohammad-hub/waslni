package com.waselni.backend.modules.payments.service;

import com.waselni.backend.modules.bookings.model.Booking;
import com.waselni.backend.modules.bookings.repository.BookingRepository;
import com.waselni.backend.modules.payments.dto.CreatePaymentRequest;
import com.waselni.backend.modules.payments.dto.PaymentResponse;
import com.waselni.backend.modules.payments.model.Payment;
import com.waselni.backend.modules.payments.repository.PaymentRepository;
import com.waselni.backend.modules.trips.model.Trip;
import com.waselni.backend.modules.trips.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final TripRepository tripRepository;

    @Transactional
    public PaymentResponse createPayment(String passengerId, CreatePaymentRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (!booking.getPassengerId().equals(passengerId)) {
            throw new IllegalStateException("You can only pay for your own bookings");
        }

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new IllegalStateException("Cannot pay for cancelled booking");
        }

        if (booking.getStatus() == Booking.BookingStatus.PAID) {
            throw new IllegalStateException("Booking already paid");
        }

        // Get trip to calculate amount
        Trip trip = tripRepository.findById(booking.getTripId())
                .orElseThrow(() -> new IllegalArgumentException("Trip not found"));

        Double amount = trip.getFare() * booking.getSeatsBooked();

        // Check if payment already exists
        if (paymentRepository.findByBookingId(request.getBookingId()).isPresent()) {
            throw new IllegalStateException("Payment already exists for this booking");
        }

        Payment payment = Payment.builder()
                .bookingId(request.getBookingId())
                .passengerId(passengerId)
                .amount(amount)
                .method(request.getMethod())
                .status(Payment.PaymentStatus.PENDING)
                .build();

        // Process payment based on method
        if (request.getMethod() == Payment.PaymentMethod.CASH) {
            // Cash payments are marked as pending until driver confirms
            payment.setStatus(Payment.PaymentStatus.PENDING);
        } else {
            // Simulate online payment processing
            try {
                String transactionId = processOnlinePayment(request);
                payment.setTransactionId(transactionId);
                payment.setStatus(Payment.PaymentStatus.SUCCESS);
                payment.setProcessedAt(Instant.now());

                // Update booking status
                booking.setStatus(Booking.BookingStatus.PAID);
                booking.setPaymentId(payment.getId());
                bookingRepository.save(booking);
            } catch (Exception e) {
                payment.setStatus(Payment.PaymentStatus.FAILED);
                payment.setFailureReason(e.getMessage());
                log.error("Payment failed for booking {}: {}", request.getBookingId(), e.getMessage());
            }
        }

        Payment saved = paymentRepository.save(payment);
        
        // Update booking with payment ID
        booking.setPaymentId(saved.getId());
        bookingRepository.save(booking);

        return toResponse(saved);
    }

    public PaymentResponse confirmCashPayment(String bookingId) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        if (payment.getMethod() != Payment.PaymentMethod.CASH) {
            throw new IllegalStateException("This is not a cash payment");
        }

        if (payment.getStatus() == Payment.PaymentStatus.SUCCESS) {
            throw new IllegalStateException("Payment already confirmed");
        }

        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setProcessedAt(Instant.now());
        Payment saved = paymentRepository.save(payment);

        // Update booking status
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        booking.setStatus(Booking.BookingStatus.PAID);
        bookingRepository.save(booking);

        return toResponse(saved);
    }

    public List<PaymentResponse> getPassengerPayments(String passengerId) {
        return paymentRepository.findByPassengerId(passengerId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public PaymentResponse getPaymentById(String paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return toResponse(payment);
    }

    public PaymentResponse getPaymentByBookingId(String bookingId) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return toResponse(payment);
    }

    // Simulate online payment processing
    private String processOnlinePayment(CreatePaymentRequest request) {
        // In production, this would integrate with a payment gateway
        // For now, simulate successful payment
        return "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private PaymentResponse toResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .bookingId(payment.getBookingId())
                .passengerId(payment.getPassengerId())
                .amount(payment.getAmount())
                .method(payment.getMethod().name())
                .status(payment.getStatus().name())
                .transactionId(payment.getTransactionId())
                .failureReason(payment.getFailureReason())
                .createdAt(payment.getCreatedAt())
                .processedAt(payment.getProcessedAt())
                .build();
    }
}

