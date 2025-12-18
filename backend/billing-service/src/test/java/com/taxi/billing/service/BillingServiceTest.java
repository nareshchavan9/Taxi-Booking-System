package com.taxi.billing.service;

import com.taxi.billing.entity.Bill;
import com.taxi.billing.repository.BillRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BillingServiceTest {

    @Mock
    private BillRepository repository;

    @InjectMocks
    private BillingService billingService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void generateBill_Success() {
        billingService.generateBill(1L, 3L, "John Doe", "2023-10", 100.0);

        verify(repository, times(1)).save(any(Bill.class));
    }

    @Test
    void markAsPaid_Success() {
        Bill bill = new Bill();
        bill.setId(1L);
        bill.setStatus("PENDING");

        when(repository.findById(1L)).thenReturn(Optional.of(bill));
        when(repository.save(any(Bill.class))).thenReturn(bill);

        Bill result = billingService.markAsPaid(1L);

        assertEquals("PAID", result.getStatus());
    }
}
