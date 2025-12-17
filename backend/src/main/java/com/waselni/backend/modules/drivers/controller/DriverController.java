package com.waselni.backend.modules.drivers.controller;

import com.waselni.backend.modules.drivers.dto.CreateDriverRequest;
import com.waselni.backend.modules.drivers.dto.DriverResponse;
import com.waselni.backend.modules.drivers.dto.UpdateLocationRequest;
import com.waselni.backend.modules.drivers.service.DriverService;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DriverController {

    private final DriverService driverService;
    private final UserRepository userRepository;

    // Company Admin endpoints
    @PostMapping("/company/drivers")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<DriverResponse> createDriver(
            Authentication auth,
            @Valid @RequestBody CreateDriverRequest request
    ) {
        return ResponseEntity.ok(driverService.createDriver(auth.getName(), request));
    }

    @GetMapping("/company/drivers")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<List<DriverResponse>> getCompanyDrivers(Authentication auth) {
        User adminUser = userRepository.findById(auth.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(driverService.getDriversByCompany(adminUser.getCompanyId()));
    }

    @GetMapping("/company/drivers/pending")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<List<DriverResponse>> getPendingDrivers(Authentication auth) {
        User adminUser = userRepository.findById(auth.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(driverService.getPendingDrivers(adminUser.getCompanyId()));
    }

    @PostMapping("/company/drivers/{driverId}/approve")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<DriverResponse> approveDriver(@PathVariable String driverId) {
        return ResponseEntity.ok(driverService.approveDriver(driverId));
    }

    @PostMapping("/company/drivers/{driverId}/reject")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<DriverResponse> rejectDriver(@PathVariable String driverId) {
        return ResponseEntity.ok(driverService.rejectDriver(driverId));
    }

    @PostMapping("/company/drivers/{driverId}/deactivate")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<Map<String, String>> deactivateDriver(@PathVariable String driverId) {
        driverService.deactivateDriver(driverId);
        return ResponseEntity.ok(Map.of("message", "Driver deactivated"));
    }

    // Driver endpoints
    @GetMapping("/driver/profile")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<DriverResponse> getDriverProfile(Authentication auth) {
        return ResponseEntity.ok(driverService.getDriverByUserId(auth.getName()));
    }

    @PostMapping("/driver/location")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<Map<String, String>> updateLocation(
            Authentication auth,
            @Valid @RequestBody UpdateLocationRequest request
    ) {
        driverService.updateLocation(auth.getName(), request);
        return ResponseEntity.ok(Map.of("message", "Location updated"));
    }
}

