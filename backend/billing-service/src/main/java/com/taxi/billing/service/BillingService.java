package com.taxi.billing.service;

import com.taxi.billing.entity.Bill;
import com.taxi.billing.repository.BillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillingService {

    @Autowired
    private BillRepository repository;

    public Bill generateBill(Long companyId, Long driverId, String driverName, String month, Double amount) {
        // We'll treat each ride as a separate bill entry for this specific request
        // instead of monthly accumulation, or at least track by driver
        Bill bill = new Bill();
        bill.setCompanyId(companyId);
        bill.setDriverId(driverId);
        bill.setDriverName(driverName);
        bill.setMonth(month);
        bill.setTotalAmount(amount);
        bill.setStatus("DUE");
        return repository.save(bill);
    }

    public List<Bill> getBillingHistory(Long companyId) {
        return repository.findByCompanyId(companyId);
    }

    public List<Bill> getDriverHistory(Long driverId) {
        return repository.findByDriverId(driverId);
    }

    public Bill markAsPaid(Long id) {
        Bill bill = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));
        bill.setStatus("PAID");
        return repository.save(bill);
    }

    public void deleteBill(Long id) {
        repository.deleteById(id);
    }
}
