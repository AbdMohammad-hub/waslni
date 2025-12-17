package com.waselni.backend.config;

import com.waselni.backend.modules.users.model.User;
import com.waselni.backend.modules.users.model.UserRole;
import com.waselni.backend.modules.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Create default system admin if not exists
        if (!userRepository.existsByPhone("0599999999")) {
            User admin = User.builder()
                    .name("System Admin")
                    .phone("0599999999")
                    .role(UserRole.SYSTEM_ADMIN)
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .requiresPasswordChange(false)
                    .build();
            
            userRepository.save(admin);
            log.info("Default System Admin created:");
            log.info("  Phone: 0599999999");
            log.info("  Password: admin123");
            log.info("  (Please change this password in production!)");
        }
    }
}

