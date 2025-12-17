package com.waselni.backend.modules.drivers.repository;

import com.waselni.backend.modules.drivers.model.Driver;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends MongoRepository<Driver, String> {
    Optional<Driver> findByUserId(String userId);
    List<Driver> findByCompanyId(String companyId);
    List<Driver> findByCompanyIdAndVerificationStatus(String companyId, Driver.VerificationStatus status);
    List<Driver> findByVerificationStatus(Driver.VerificationStatus status);
    boolean existsByUserId(String userId);
    boolean existsByLicenseNumber(String licenseNumber);
}

