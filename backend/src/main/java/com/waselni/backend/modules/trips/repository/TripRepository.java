package com.waselni.backend.modules.trips.repository;

import com.waselni.backend.modules.trips.model.Trip;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.Instant;
import java.util.List;

public interface TripRepository extends MongoRepository<Trip, String> {
    List<Trip> findByDriverId(String driverId);
    
    List<Trip> findByDriverIdAndStatus(String driverId, Trip.TripStatus status);
    
    List<Trip> findByCompanyId(String companyId);
    
    List<Trip> findByStatus(Trip.TripStatus status);
    
    // Find available trips (scheduled, with available seats, after current time)
    @Query("{ 'status': 'SCHEDULED', 'availableSeats': { $gt: 0 }, 'pickupTime': { $gte: ?0 } }")
    List<Trip> findAvailableTrips(Instant fromTime);
    
    // Find trips near a location (basic query - for production use geo-spatial indexes)
    @Query("{ 'status': 'SCHEDULED', 'availableSeats': { $gt: 0 }, 'pickupTime': { $gte: ?0 } }")
    List<Trip> findAvailableTripsNear(Instant fromTime);
}

