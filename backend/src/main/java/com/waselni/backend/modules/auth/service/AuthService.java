package com.waselni.backend.modules.auth.service;

import com.waselni.backend.common.exception.ConflictException;
import com.waselni.backend.modules.auth.dto.*;
import com.waselni.backend.modules.users.dto.PassengerSignUpRequest;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;
import com.waselni.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OtpService otpService;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder;

    public void sendOtp(OtpRequest request) {
        otpService.generateOtp(request.getPhone());
    }

    public LoginResponse verifyOtpAndLogin(OtpVerifyRequest request) {
        if (!otpService.verifyOtp(request.getPhone(), request.getOtp())) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String token = jwtService.generateToken(user.getId(), user.getRole().name());

        return new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getRole().name(),
                user.isRequiresPasswordChange()
        );
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getId(), user.getRole().name());

        return new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getRole().name(),
                user.isRequiresPasswordChange()
        );
    }

    public LoginResponse signUpPassenger(PassengerSignUpRequest request, String otp) {
        // Verify OTP first
        if (!otpService.verifyOtp(request.getPhone(), otp)) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        if (userRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Phone already registered");
        }

        User user = User.builder()
                .role(UserRole.PASSENGER)
                .name(request.getName())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .requiresPasswordChange(false)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId(), saved.getRole().name());

        return new LoginResponse(
                token,
                saved.getId(),
                saved.getName(),
                saved.getPhone(),
                saved.getRole().name(),
                false
        );
    }

    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setRequiresPasswordChange(false);
        userRepository.save(user);
    }
}

