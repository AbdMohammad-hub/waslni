package com.waselni.backend.modules.admin.controller;

import com.waselni.backend.modules.bookings.repository.BookingRepository;
import com.waselni.backend.modules.companies.dto.CompanyResponse;
import com.waselni.backend.modules.companies.service.CompanyService;
import com.waselni.backend.modules.drivers.dto.DriverResponse;
import com.waselni.backend.modules.drivers.model.Driver;
import com.waselni.backend.modules.drivers.repository.DriverRepository;
import com.waselni.backend.modules.drivers.service.DriverService;
import com.waselni.backend.modules.payments.repository.PaymentRepository;
import com.waselni.backend.modules.trips.repository.TripRepository;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SYSTEM_ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final CompanyService companyService;
    private final DriverService driverService;
    private final DriverRepository driverRepository;
    private final TripRepository tripRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalUsers", userRepository.count());
        stats.put("totalPassengers", userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.PASSENGER).count());
        stats.put("totalDrivers", driverRepository.count());
        stats.put("approvedDrivers", driverRepository.findByVerificationStatus(Driver.VerificationStatus.APPROVED).size());
        stats.put("pendingDrivers", driverRepository.findByVerificationStatus(Driver.VerificationStatus.PENDING).size());
        stats.put("totalTrips", tripRepository.count());
        stats.put("totalBookings", bookingRepository.count());
        stats.put("totalPayments", paymentRepository.count());

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<User> getUserById(@PathVariable String userId) {
        return ResponseEntity.ok(userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found")));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable String userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    @GetMapping("/drivers")
    public ResponseEntity<List<Driver>> getAllDrivers() {
        return ResponseEntity.ok(driverRepository.findAll());
    }

    @GetMapping("/drivers/pending")
    public ResponseEntity<List<Driver>> getPendingDrivers() {
        return ResponseEntity.ok(driverRepository.findByVerificationStatus(Driver.VerificationStatus.PENDING));
    }

    @PostMapping("/drivers/{driverId}/approve")
    public ResponseEntity<DriverResponse> approveDriver(@PathVariable String driverId) {
        return ResponseEntity.ok(driverService.approveDriver(driverId));
    }

    @PostMapping("/drivers/{driverId}/reject")
    public ResponseEntity<DriverResponse> rejectDriver(@PathVariable String driverId) {
        return ResponseEntity.ok(driverService.rejectDriver(driverId));
    }

    // Create system admin (only existing system admin can do this)
    @PostMapping("/create-admin")
    public ResponseEntity<Map<String, String>> createSystemAdmin(
            @RequestParam String name,
            @RequestParam String phone,
            @RequestParam String password
    ) {
        if (userRepository.existsByPhone(phone)) {
            throw new IllegalStateException("Phone already registered");
        }

        User admin = User.builder()
                .name(name)
                .phone(phone)
                .role(UserRole.SYSTEM_ADMIN)
                .passwordHash(passwordEncoder.encode(password))
                .requiresPasswordChange(false)
                .build();

        userRepository.save(admin);
        return ResponseEntity.ok(Map.of("message", "System admin created"));
    }
}

