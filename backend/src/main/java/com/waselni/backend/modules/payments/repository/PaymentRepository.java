package com.waselni.backend.modules.payments.repository;

import com.waselni.backend.modules.payments.model.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends MongoRepository<Payment, String> {
    Optional<Payment> findByBookingId(String bookingId);
    List<Payment> findByPassengerId(String passengerId);
    List<Payment> findByStatus(Payment.PaymentStatus status);
}

