package com.taxi.booking.service;

import com.taxi.booking.entity.Booking;
import com.taxi.booking.repository.BookingRepository;
import com.taxi.booking.client.CabClient;
import com.taxi.booking.client.BillingClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BookingServiceTest {

    @Mock
    private BookingRepository repository;

    @Mock
    private CabClient cabClient;

    @Mock
    private BillingClient billingClient;

    @InjectMocks
    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createBooking_Success() {
        Booking booking = new Booking();
        booking.setCabId(1L);

        when(repository.save(any(Booking.class))).thenReturn(booking);

        Booking result = bookingService.createBooking(booking);

        assertNotNull(result);
        assertEquals("PENDING", result.getStatus());
    }

    @Test
    void updateBookingStatus_ToCompleted_Success() {
        Booking booking = new Booking();
        booking.setId(1L);
        booking.setCabId(1L);
        booking.setStatus("PENDING");
        booking.setFare(50.0);

        when(repository.findById(1L)).thenReturn(Optional.of(booking));
        when(repository.save(any(Booking.class))).thenReturn(booking);

        // Mock CabDTO for driver details
        com.taxi.booking.dto.CabDTO cabDTO = new com.taxi.booking.dto.CabDTO();
        cabDTO.setDriverId(3L);
        cabDTO.setDriverName("John Doe");
        when(cabClient.getCabById(1L)).thenReturn(cabDTO);

        Booking result = bookingService.updateBookingStatus(1L, "COMPLETED");

        assertEquals("COMPLETED", result.getStatus());
        verify(billingClient, times(1)).addCharge(eq(1L), eq(3L), eq("John Doe"), anyString(), anyDouble());
    }
}
