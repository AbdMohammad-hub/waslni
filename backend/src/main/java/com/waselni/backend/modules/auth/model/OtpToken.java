package com.waselni.backend.modules.auth.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "otp_tokens")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OtpToken {
    @Id
    private String id;
    
    @Indexed
    private String phone;
    
    private String otp;
    
    private boolean used;
    
    @Indexed(expireAfterSeconds = 300) // Auto-delete after 5 minutes
    @Builder.Default
    private Instant createdAt = Instant.now();
}

