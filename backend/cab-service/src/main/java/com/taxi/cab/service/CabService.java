package com.taxi.cab.service;

import com.taxi.cab.entity.Cab;
import com.taxi.cab.repository.CabRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CabService {

    @Autowired
    private CabRepository repository;

    public Cab saveCab(Cab cab) {
        return repository.save(cab);
    }

    public List<Cab> getAllCabs() {
        return repository.findAll();
    }

    public List<Cab> getAvailableCabs() {
        return repository.findAll().stream()
            .filter(cab -> cab.isAvailable() && cab.getAvailableSeats() != null && cab.getAvailableSeats() > 0)
            .collect(java.util.stream.Collectors.toList());
    }

    public Cab getCabById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cab not found with id: " + id));
    }

    public Cab updateAvailability(Long id, boolean available) {
        Cab cab = getCabById(id);
        cab.setAvailable(available);
        return repository.save(cab);
    }

    public Cab updateCab(Long id, Cab cabDetails) {
        Cab cab = getCabById(id);
        cab.setVehicleNumber(cabDetails.getVehicleNumber());
        cab.setCabType(cabDetails.getCabType());
        cab.setSeatingCapacity(cabDetails.getSeatingCapacity());
        cab.setCurrentLocation(cabDetails.getCurrentLocation());
        cab.setAllowedPickupLocation(cabDetails.getAllowedPickupLocation());
        cab.setAllowedDropLocation(cabDetails.getAllowedDropLocation());
        // Simple update: assumes driver doesn't change here or handling it separately
        return repository.save(cab);
    }

    public void deleteCab(Long id) {
        repository.deleteById(id);
    }

    public java.util.Optional<Cab> getCabByDriverId(Long driverId) {
        return repository.findAll().stream()
            .filter(cab -> cab.getDriverId() != null && cab.getDriverId().equals(driverId))
            .findFirst();
    }

    public Cab updateAvailableSeats(Long id, int seats) {
        Cab cab = getCabById(id);
        cab.setAvailableSeats(seats);
        return repository.save(cab);
    }

    public Cab decrementAvailableSeats(Long id) {
        Cab cab = getCabById(id);
        if (cab.getAvailableSeats() != null && cab.getAvailableSeats() > 0) {
            cab.setAvailableSeats(cab.getAvailableSeats() - 1);
            return repository.save(cab);
        }
        throw new RuntimeException("No available seats in cab: " + id);
    }

    public Cab incrementAvailableSeats(Long id) {
        Cab cab = getCabById(id);
        if (cab.getAvailableSeats() != null && cab.getSeatingCapacity() != null 
            && cab.getAvailableSeats() < cab.getSeatingCapacity()) {
            cab.setAvailableSeats(cab.getAvailableSeats() + 1);
            return repository.save(cab);
        }
        return cab;
    }
}
