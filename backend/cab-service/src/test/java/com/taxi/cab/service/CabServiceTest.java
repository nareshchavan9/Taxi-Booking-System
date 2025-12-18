package com.taxi.cab.service;

import com.taxi.cab.entity.Cab;
import com.taxi.cab.repository.CabRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CabServiceTest {

    @Mock
    private CabRepository repository;

    @InjectMocks
    private CabService cabService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getCabById_Success() {
        Cab cab = new Cab();
        cab.setId(1L);
        cab.setVehicleNumber("XYZ-123");

        when(repository.findById(1L)).thenReturn(Optional.of(cab));

        Cab result = cabService.getCabById(1L);

        assertNotNull(result);
        assertEquals("XYZ-123", result.getVehicleNumber());
    }

    @Test
    void updateAvailability_Success() {
        Cab cab = new Cab();
        cab.setId(1L);
        cab.setAvailable(false);

        when(repository.findById(1L)).thenReturn(Optional.of(cab));
        when(repository.save(any(Cab.class))).thenReturn(cab);

        Cab result = cabService.updateAvailability(1L, true);

        assertTrue(result.isAvailable());
        verify(repository, times(1)).save(cab);
    }

    @Test
    void decrementAvailableSeats_Success() {
        Cab cab = new Cab();
        cab.setId(1L);
        cab.setAvailableSeats(4);

        when(repository.findById(1L)).thenReturn(Optional.of(cab));
        when(repository.save(any(Cab.class))).thenReturn(cab);

        Cab result = cabService.decrementAvailableSeats(1L);

        assertEquals(3, result.getAvailableSeats());
    }
}
