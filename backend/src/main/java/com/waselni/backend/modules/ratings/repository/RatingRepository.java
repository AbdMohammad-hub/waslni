package com.waselni.backend.modules.ratings.repository;

import com.waselni.backend.modules.ratings.model.Rating;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RatingRepository extends MongoRepository<Rating, String> {
    List<Rating> findByDriverId(String driverId);
    List<Rating> findByPassengerId(String passengerId);
    Optional<Rating> findByTripIdAndPassengerId(String tripId, String passengerId);
    boolean existsByTripIdAndPassengerId(String tripId, String passengerId);
    
    @Aggregation(pipeline = {
        "{ $match: { driverId: ?0 } }",
        "{ $group: { _id: null, avgScore: { $avg: '$score' } } }"
    })
    Double getAverageRatingForDriver(String driverId);
}

