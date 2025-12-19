package com.taxi.billing.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "BOOKING-SERVICE")
public interface BookingClient {
    @PutMapping("/bookings/{id}/payment-status")
    void updatePaymentStatus(@PathVariable("id") Long id, @RequestParam("status") String status);
}
