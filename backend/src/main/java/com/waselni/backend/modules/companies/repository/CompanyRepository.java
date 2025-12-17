package com.waselni.backend.modules.companies.repository;

import com.waselni.backend.modules.companies.model.Company;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends MongoRepository<Company, String> {
    Optional<Company> findByAdminUserId(String adminUserId);
    List<Company> findByActiveTrue();
    boolean existsByName(String name);
}

