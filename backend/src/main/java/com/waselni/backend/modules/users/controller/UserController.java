package com.waselni.backend.modules.users.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.waselni.backend.modules.users.dto.PassengerSignUpRequest;
import com.waselni.backend.modules.users.dto.PassengerSignUpResponse;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
import com.waselni.backend.modules.users.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    // TEMP test endpoint (we can remove later)
    @GetMapping
    public List<User> listUsers() {
        return userRepository.findAll();
    }

    // ✅ Passenger Sign Up (SRS: allowed)
    @PostMapping("/passenger/signup")
    public PassengerSignUpResponse signUpPassenger(@Valid @RequestBody PassengerSignUpRequest req) {
        return userService.signUpPassenger(req);
    }
}
