package com.waselni.backend.modules.drivers.service;

import com.waselni.backend.common.exception.ConflictException;
import com.waselni.backend.modules.companies.model.Company;
import com.waselni.backend.modules.companies.repository.CompanyRepository;
import com.waselni.backend.modules.drivers.dto.CreateDriverRequest;
import com.waselni.backend.modules.drivers.dto.DriverResponse;
import com.waselni.backend.modules.drivers.dto.UpdateLocationRequest;
import com.waselni.backend.modules.drivers.model.Driver;
import com.waselni.backend.modules.drivers.repository.DriverRepository;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DriverService {

    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public DriverResponse createDriver(String companyAdminUserId, CreateDriverRequest request) {
        // Get company for this admin
        User adminUser = userRepository.findById(companyAdminUserId)
                .orElseThrow(() -> new IllegalArgumentException("Admin user not found"));

        Company company = companyRepository.findById(adminUser.getCompanyId())
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));

        // Validate uniqueness
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Phone already registered");
        }
        if (driverRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new ConflictException("License number already registered");
        }

        // Generate temporary password
        String tempPassword = generateTempPassword();

        // Create user account for driver
        User driverUser = User.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .role(UserRole.DRIVER)
                .passwordHash(passwordEncoder.encode(tempPassword))
                .requiresPasswordChange(true)
                .companyId(company.getId())
                .build();

        User savedUser = userRepository.save(driverUser);

        // Create driver record
        Driver driver = Driver.builder()
                .userId(savedUser.getId())
                .companyId(company.getId())
                .licenseNumber(request.getLicenseNumber())
                .car(Driver.CarInfo.builder()
                        .model(request.getCarModel())
                        .color(request.getCarColor())
                        .plateNumber(request.getPlateNumber())
                        .year(request.getCarYear())
                        .seats(request.getSeats())
                        .build())
                .verificationStatus(Driver.VerificationStatus.PENDING)
                .build();

        Driver savedDriver = driverRepository.save(driver);

        // Log temp password (in production, send via SMS)
        log.info("Temp password for driver {}: {}", request.getPhone(), tempPassword);

        return toResponse(savedDriver, savedUser);
    }

    public List<DriverResponse> getDriversByCompany(String companyId) {
        return driverRepository.findByCompanyId(companyId).stream()
                .map(driver -> {
                    User user = userRepository.findById(driver.getUserId()).orElse(null);
                    return toResponse(driver, user);
                })
                .collect(Collectors.toList());
    }

    public List<DriverResponse> getPendingDrivers(String companyId) {
        return driverRepository.findByCompanyIdAndVerificationStatus(companyId, Driver.VerificationStatus.PENDING)
                .stream()
                .map(driver -> {
                    User user = userRepository.findById(driver.getUserId()).orElse(null);
                    return toResponse(driver, user);
                })
                .collect(Collectors.toList());
    }

    public DriverResponse approveDriver(String driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        driver.setVerificationStatus(Driver.VerificationStatus.APPROVED);
        Driver saved = driverRepository.save(driver);

        User user = userRepository.findById(driver.getUserId()).orElse(null);
        return toResponse(saved, user);
    }

    public DriverResponse rejectDriver(String driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        driver.setVerificationStatus(Driver.VerificationStatus.REJECTED);
        Driver saved = driverRepository.save(driver);

        User user = userRepository.findById(driver.getUserId()).orElse(null);
        return toResponse(saved, user);
    }

    public DriverResponse getDriverByUserId(String userId) {
        Driver driver = driverRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));
        User user = userRepository.findById(userId).orElse(null);
        return toResponse(driver, user);
    }

    public void updateLocation(String userId, UpdateLocationRequest request) {
        Driver driver = driverRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));

        driver.setCurrentLatitude(request.getLatitude());
        driver.setCurrentLongitude(request.getLongitude());
        driverRepository.save(driver);
    }

    public void deactivateDriver(String driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new IllegalArgumentException("Driver not found"));
        driver.setActive(false);
        driverRepository.save(driver);
    }

    private String generateTempPassword() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(chars.charAt(secureRandom.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private DriverResponse toResponse(Driver driver, User user) {
        return DriverResponse.builder()
                .id(driver.getId())
                .userId(driver.getUserId())
                .companyId(driver.getCompanyId())
                .name(user != null ? user.getName() : null)
                .phone(user != null ? user.getPhone() : null)
                .licenseNumber(driver.getLicenseNumber())
                .car(driver.getCar())
                .verificationStatus(driver.getVerificationStatus().name())
                .active(driver.isActive())
                .currentLatitude(driver.getCurrentLatitude())
                .currentLongitude(driver.getCurrentLongitude())
                .createdAt(driver.getCreatedAt())
                .build();
    }
}

