package com.waselni.backend.modules.tracking.controller;

import com.waselni.backend.modules.drivers.repository.DriverRepository;
import com.waselni.backend.modules.tracking.dto.LocationUpdate;
import com.waselni.backend.modules.trips.model.Trip;
import com.waselni.backend.modules.trips.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.time.Instant;

@Controller
@RequiredArgsConstructor
@Slf4j
public class TrackingController {

    private final SimpMessagingTemplate messagingTemplate;
    private final TripRepository tripRepository;
    private final DriverRepository driverRepository;

    /**
     * Receives location updates from drivers and broadcasts to subscribed passengers
     * Driver sends to: /app/location
     * Passengers subscribe to: /topic/trip/{tripId}/location
     */
    @MessageMapping("/location")
    public void handleLocationUpdate(@Payload LocationUpdate update) {
        log.debug("Location update received: {}", update);

        // Validate trip is active
        Trip trip = tripRepository.findById(update.getTripId()).orElse(null);
        if (trip == null || trip.getStatus() != Trip.TripStatus.ACTIVE) {
            log.warn("Ignoring location update for non-active trip: {}", update.getTripId());
            return;
        }

        // Update driver's current location in database
        driverRepository.findById(update.getDriverId()).ifPresent(driver -> {
            driver.setCurrentLatitude(update.getLatitude());
            driver.setCurrentLongitude(update.getLongitude());
            driverRepository.save(driver);
        });

        // Set timestamp if not provided
        if (update.getTimestamp() == null) {
            update.setTimestamp(Instant.now());
        }

        // Broadcast to all subscribers of this trip
        messagingTemplate.convertAndSend(
                "/topic/trip/" + update.getTripId() + "/location",
                update
        );
    }
}

