package com.waselni.backend.modules.notifications.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
@Builder
public class NotificationResponse {
    private String id;
    private String userId;
    private String title;
    private String body;
    private String type;
    private boolean read;
    private String referenceId;
    private Instant createdAt;
}

