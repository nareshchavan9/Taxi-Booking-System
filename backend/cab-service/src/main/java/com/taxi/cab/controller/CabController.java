package com.taxi.cab.controller;

import com.taxi.cab.entity.Cab;
import com.taxi.cab.service.CabService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cabs")
public class CabController {

    @Autowired
    private CabService cabService;

    @PostMapping
    public ResponseEntity<Cab> createCab(@RequestBody Cab cab) {
        Cab savedCab = cabService.saveCab(cab);
        return ResponseEntity.ok(savedCab);
    }

    @GetMapping
    public ResponseEntity<List<Cab>> getAllCabs() {
        return ResponseEntity.ok(cabService.getAllCabs());
    }

    @GetMapping("/available")
    public ResponseEntity<List<Cab>> getAvailableCabs() {
        return ResponseEntity.ok(cabService.getAvailableCabs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cab> getCabById(@PathVariable Long id) {
        return ResponseEntity.ok(cabService.getCabById(id));
    }

    @PutMapping("/{id}/availability")
    public ResponseEntity<Cab> updateAvailability(
            @PathVariable Long id,
            @RequestParam boolean available) {
        return ResponseEntity.ok(cabService.updateAvailability(id, available));
    }

    @GetMapping("/driver/{driverId}")
    public ResponseEntity<Cab> getCabByDriverId(@PathVariable Long driverId) {
        return cabService.getCabByDriverId(driverId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/seats")
    public ResponseEntity<Cab> updateAvailableSeats(
            @PathVariable Long id,
            @RequestParam int seats) {
        return ResponseEntity.ok(cabService.updateAvailableSeats(id, seats));
    }

    @PutMapping("/{id}/increment-seats")
    public ResponseEntity<Cab> incrementSeats(@PathVariable Long id) {
        return ResponseEntity.ok(cabService.incrementAvailableSeats(id));
    }

    @PutMapping("/{id}/decrement-seats")
    public ResponseEntity<Cab> decrementSeats(@PathVariable Long id) {
        return ResponseEntity.ok(cabService.decrementAvailableSeats(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cab> updateCab(@PathVariable Long id, @RequestBody Cab cabDetails) {
        return ResponseEntity.ok(cabService.updateCab(id, cabDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCab(@PathVariable Long id) {
        cabService.deleteCab(id);
        return ResponseEntity.noContent().build();
    }
}
