package com.taxi.booking.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "BILLING-SERVICE")
public interface BillingClient {
    @PostMapping("/billing/addCharge")
    void addCharge(@RequestParam("companyId") Long companyId,
            @RequestParam("driverId") Long driverId,
            @RequestParam("driverName") String driverName,
            @RequestParam("month") String month,
            @RequestParam("amount") Double amount,
            @RequestParam("bookingId") Long bookingId);
}
