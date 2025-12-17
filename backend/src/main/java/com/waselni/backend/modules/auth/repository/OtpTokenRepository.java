package com.waselni.backend.modules.auth.repository;

import com.waselni.backend.modules.auth.model.OtpToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OtpTokenRepository extends MongoRepository<OtpToken, String> {
    Optional<OtpToken> findByPhoneAndOtpAndUsedFalse(String phone, String otp);
    void deleteByPhone(String phone);
}

