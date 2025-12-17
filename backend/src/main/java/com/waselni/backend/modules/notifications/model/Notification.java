package com.waselni.backend.modules.notifications.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    private String id;

    @Indexed
    private String userId;  // Reference to users._id

    private String title;

    private String body;

    private NotificationType type;

    @Builder.Default
    private boolean read = false;

    private String referenceId;  // ID of related entity (trip, booking, etc.)

    @Builder.Default
    private Instant createdAt = Instant.now();

    public enum NotificationType {
        BOOKING,
        CANCELLATION,
        PAYMENT,
        TRIP_UPDATE,
        SYSTEM
    }
}

