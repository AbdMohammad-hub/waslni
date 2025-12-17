package com.waselni.backend.modules.ratings.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "ratings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Rating {

    @Id
    private String id;

    @Indexed
    private String passengerId;  // Reference to users._id

    @Indexed
    private String driverId;  // Reference to drivers._id

    @Indexed
    private String tripId;  // Reference to trips._id

    private Integer score;  // 1-5 stars

    private String comment;  // Optional feedback

    @Builder.Default
    private Instant createdAt = Instant.now();
}

