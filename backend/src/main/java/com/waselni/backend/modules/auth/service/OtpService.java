package com.waselni.backend.modules.auth.service;

import com.waselni.backend.modules.auth.model.OtpToken;
import com.waselni.backend.modules.auth.repository.OtpTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private final OtpTokenRepository otpTokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public String generateOtp(String phone) {
        // Delete any existing OTP for this phone
        otpTokenRepository.deleteByPhone(phone);
        
        // Generate 6-digit OTP
        String otp = String.format("%06d", secureRandom.nextInt(1000000));
        
        OtpToken token = OtpToken.builder()
                .phone(phone)
                .otp(otp)
                .used(false)
                .build();
        
        otpTokenRepository.save(token);
        
        // In production, this would send SMS via an external service
        // For now, we log it for testing
        log.info("OTP for {}: {}", phone, otp);
        
        return otp;
    }

    public boolean verifyOtp(String phone, String otp) {
        Optional<OtpToken> tokenOpt = otpTokenRepository.findByPhoneAndOtpAndUsedFalse(phone, otp);
        
        if (tokenOpt.isPresent()) {
            OtpToken token = tokenOpt.get();
            token.setUsed(true);
            otpTokenRepository.save(token);
            return true;
        }
        
        return false;
    }
}

