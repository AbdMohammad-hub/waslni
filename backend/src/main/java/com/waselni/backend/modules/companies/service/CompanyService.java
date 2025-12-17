package com.waselni.backend.modules.companies.service;

import com.waselni.backend.common.exception.ConflictException;
import com.waselni.backend.modules.companies.dto.CompanyRequest;
import com.waselni.backend.modules.companies.dto.CompanyResponse;
import com.waselni.backend.modules.companies.model.Company;
import com.waselni.backend.modules.companies.repository.CompanyRepository;
import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public CompanyResponse createCompany(CompanyRequest request) {
        if (companyRepository.existsByName(request.getName())) {
            throw new ConflictException("Company with this name already exists");
        }

        if (userRepository.existsByPhone(request.getAdminPhone())) {
            throw new ConflictException("Admin phone already registered");
        }

        // Generate temporary password for company admin
        String tempPassword = generateTempPassword();

        // Create company admin user
        User adminUser = User.builder()
                .name(request.getAdminName())
                .phone(request.getAdminPhone())
                .role(UserRole.COMPANY_ADMIN)
                .passwordHash(passwordEncoder.encode(tempPassword))
                .requiresPasswordChange(true)
                .build();

        User savedAdmin = userRepository.save(adminUser);

        // Create company
        Company company = Company.builder()
                .name(request.getName())
                .address(request.getAddress())
                .phone(request.getPhone())
                .email(request.getEmail())
                .adminUserId(savedAdmin.getId())
                .build();

        Company savedCompany = companyRepository.save(company);

        // Update admin with company ID
        savedAdmin.setCompanyId(savedCompany.getId());
        userRepository.save(savedAdmin);

        // In production, send temp password via SMS
        // For now, log it
        System.out.println("Temp password for " + request.getAdminPhone() + ": " + tempPassword);

        return toResponse(savedCompany);
    }

    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<CompanyResponse> getActiveCompanies() {
        return companyRepository.findByActiveTrue().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public CompanyResponse getCompanyById(String id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));
        return toResponse(company);
    }

    public CompanyResponse updateCompany(String id, CompanyRequest request) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));

        company.setName(request.getName());
        company.setAddress(request.getAddress());
        company.setPhone(request.getPhone());
        company.setEmail(request.getEmail());

        return toResponse(companyRepository.save(company));
    }

    public void deactivateCompany(String id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));
        company.setActive(false);
        companyRepository.save(company);
    }

    public void activateCompany(String id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));
        company.setActive(true);
        companyRepository.save(company);
    }

    private String generateTempPassword() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(chars.charAt(secureRandom.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private CompanyResponse toResponse(Company company) {
        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .address(company.getAddress())
                .phone(company.getPhone())
                .email(company.getEmail())
                .adminUserId(company.getAdminUserId())
                .active(company.isActive())
                .createdAt(company.getCreatedAt())
                .build();
    }
}

