package com.waselni.backend.modules.notifications.service;

import com.waselni.backend.modules.notifications.dto.NotificationResponse;
import com.waselni.backend.modules.notifications.model.Notification;
import com.waselni.backend.modules.notifications.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void sendNotification(String userId, String title, String body, 
                                  Notification.NotificationType type, String referenceId) {
        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .body(body)
                .type(type)
                .referenceId(referenceId)
                .build();

        notificationRepository.save(notification);

        // In production, also send via FCM
        sendPushNotification(userId, title, body);
    }

    public void sendBookingNotification(String userId, String bookingId, String message) {
        sendNotification(userId, "Booking Update", message, 
                Notification.NotificationType.BOOKING, bookingId);
    }

    public void sendTripUpdateNotification(String userId, String tripId, String message) {
        sendNotification(userId, "Trip Update", message, 
                Notification.NotificationType.TRIP_UPDATE, tripId);
    }

    public void sendPaymentNotification(String userId, String paymentId, String message) {
        sendNotification(userId, "Payment Update", message, 
                Notification.NotificationType.PAYMENT, paymentId);
    }

    public void sendCancellationNotification(String userId, String referenceId, String message) {
        sendNotification(userId, "Cancellation Notice", message, 
                Notification.NotificationType.CANCELLATION, referenceId);
    }

    public List<NotificationResponse> getUserNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<NotificationResponse> getUnreadNotifications(String userId) {
        return notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    public void markAsRead(String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(String userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId);
        for (Notification notification : unread) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    private void sendPushNotification(String userId, String title, String body) {
        // In production, integrate with Firebase Cloud Messaging (FCM)
        log.info("Push notification to {}: {} - {}", userId, title, body);
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .title(notification.getTitle())
                .body(notification.getBody())
                .type(notification.getType().name())
                .read(notification.isRead())
                .referenceId(notification.getReferenceId())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}

