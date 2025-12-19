package com.taxi.billing.controller;

import com.taxi.billing.entity.Bill;
import com.taxi.billing.service.BillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/billing")
public class BillingController {

    @Autowired
    private BillingService service;

    // Simulation endpoint to add charge to a monthly bill
    @PostMapping("/addCharge")
    public Bill addCharge(@RequestParam Long companyId, @RequestParam Long driverId, @RequestParam String driverName,
            @RequestParam String month, @RequestParam Double amount, @RequestParam(required = false) Long bookingId) {
        return service.generateBill(companyId, driverId, driverName, month, amount, bookingId);
    }

    @GetMapping("/history/{companyId}")
    public List<Bill> getHistory(@PathVariable Long companyId) {
        return service.getBillingHistory(companyId);
    }

    @GetMapping("/driver/{driverId}")
    public List<Bill> getDriverHistory(@PathVariable Long driverId) {
        return service.getDriverHistory(driverId);
    }

    @PutMapping("/{id}/pay")
    public Bill markAsPaid(@PathVariable Long id) {
        return service.markAsPaid(id);
    }

    @DeleteMapping("/{id}")
    public String deleteBill(@PathVariable Long id) {
        service.deleteBill(id);
        return "Bill deleted successfully";
    }
}
