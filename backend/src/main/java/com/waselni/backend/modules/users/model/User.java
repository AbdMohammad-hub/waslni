package com.waselni.backend.modules.users.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Document(collection = "users")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class User {

    @Id
    private String id;

    private UserRole role;

    private String name;

    @Indexed(unique = true)
    private String phone;

    private String passwordHash;

    @Builder.Default
    private boolean requiresPasswordChange = false;

    private String companyId;  // For company_admin role

    @Builder.Default
    private Instant createdAt = Instant.now();
}
