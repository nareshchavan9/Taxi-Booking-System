package com.taxi.booking.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "CAB-SERVICE")
public interface CabClient {
    @PutMapping("/cabs/{id}/availability")
    void updateAvailability(@PathVariable("id") Long id, @RequestParam("available") boolean available);

    @PutMapping("/cabs/{id}/seats")
    void updateSeats(@PathVariable("id") Long cabId, @RequestParam("seats") int seats);

    @PutMapping("/cabs/{id}/increment-seats")
    void incrementSeats(@PathVariable("id") Long id);

    @PutMapping("/cabs/{id}/decrement-seats")
    void decrementSeats(@PathVariable("id") Long id);

    @GetMapping("/cabs/{id}")
    com.taxi.booking.dto.CabDTO getCabById(@PathVariable("id") Long id);
}
