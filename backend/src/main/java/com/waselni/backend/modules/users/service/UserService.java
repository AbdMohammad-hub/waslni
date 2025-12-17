package com.waselni.backend.modules.users.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.waselni.backend.common.exception.ConflictException;
import com.waselni.backend.modules.users.dto.PassengerSignUpRequest;
import com.waselni.backend.modules.users.dto.PassengerSignUpResponse;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public PassengerSignUpResponse signUpPassenger(PassengerSignUpRequest req) {
        if (userRepository.existsByPhone(req.getPhone())) {
            throw new ConflictException("Phone already registered");
        }

        User user = User.builder()
                .role(UserRole.PASSENGER)
                .name(req.getName())
                .phone(req.getPhone())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .build();

        User saved = userRepository.save(user);

        return new PassengerSignUpResponse(
                saved.getId(),
                saved.getName(),
                saved.getPhone(),
                saved.getRole().name()
        );
    }
}
