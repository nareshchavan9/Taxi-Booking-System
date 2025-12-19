package com.taxi.booking.service;

import com.taxi.booking.entity.Booking;
import com.taxi.booking.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository repository;

    @Autowired
    private com.taxi.booking.client.BillingClient billingClient;

    @Autowired
    private com.taxi.booking.client.CabClient cabClient;

    public Booking createBooking(Booking booking) {
        booking.setBookingTime(LocalDateTime.now());
        booking.setStatus("PENDING");
        booking.setFare(0.0); // Will be calculated on completion
        booking.setPaymentStatus("DUE");

        // Decrement available seats in the cab
        try {
            cabClient.decrementSeats(booking.getCabId());
        } catch (Exception e) {
            System.err.println("Failed to decrement cab seats: " + e.getMessage());
        }

        return repository.save(booking);
    }

    public Booking updateBooking(Long id, Booking details) {
        Booking booking = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setPickupLocation(details.getPickupLocation());
        booking.setDropLocation(details.getDropLocation());
        // We could also update bookingTime here if we wanted to move it to backend

        return repository.save(booking);
    }

    public Booking updateBookingStatus(Long id, String status) {
        Booking booking = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        String oldStatus = booking.getStatus();
        booking.setStatus(status);

        if (status.equals("COMPLETED")) {
            Double fare = calculateFare(booking);
            booking.setFare(fare);

            // Notify Billing Service
            try {
                // Fetch cab details to get driver info
                com.taxi.booking.dto.CabDTO cab = cabClient.getCabById(booking.getCabId());
                String driverName = (cab != null) ? cab.getDriverName() : "Unknown Driver";
                Long driverId = (cab != null) ? cab.getDriverId() : 0L;

                // For demo, we use companyId 1 and current month
                String currentMonth = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM")
                        .format(java.time.LocalDate.now());
                billingClient.addCharge(1L, driverId, driverName, currentMonth, fare, booking.getId());

                // Restore seat in the cab
                cabClient.incrementSeats(booking.getCabId());
            } catch (Exception e) {
                System.err.println("Failed to notify billing service or restore seats: " + e.getMessage());
            }
        } else if (status.equals("CANCELLED") && "PENDING".equals(oldStatus)) {
            // Restore seat if cancelled from PENDING
            try {
                cabClient.incrementSeats(booking.getCabId());
            } catch (Exception e) {
                System.err.println("Failed to restore seats on cancellation: " + e.getMessage());
            }
        }

        return repository.save(booking);
    }

    public Booking completeBooking(Long id) {
        return updateBookingStatus(id, "COMPLETED");
    }

    public Booking cancelBooking(Long id) {
        return updateBookingStatus(id, "CANCELLED");
    }

    public Booking updatePaymentStatus(Long id, String status) {
        Booking booking = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setPaymentStatus(status);
        return repository.save(booking);
    }

    public List<Booking> getEmployeeBookings(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public List<Booking> getCabBookings(Long cabId) {
        return repository.findByCabId(cabId);
    }

    public List<Booking> getAllBookings() {
        return repository.findAll();
    }

    private Double calculateFare(Booking booking) {
        // Simple fare calculation based on distance estimate
        return 50.0 + (Math.random() * 100);
    }
}
