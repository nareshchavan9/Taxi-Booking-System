package com.taxi.cab.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "cabs")
public class Cab {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "vehicle_number")
    private String vehicleNumber;
    
    @Column(name = "driver_name")
    private String driverName;
    
    @Column(name = "cab_type")
    private String cabType;
    
    private boolean available;
    
    @Column(name = "current_location")
    private String currentLocation;
    
    @Column(name = "driver_id")
    private Long driverId;
    
    @Column(name = "driver_email")
    private String driverEmail;
    
    @Column(name = "seating_capacity")
    private Integer seatingCapacity;
    
    @Column(name = "available_seats")
    private Integer availableSeats;
    
    @Column(name = "allowed_pickup_location")
    private String allowedPickupLocation;
    
    @Column(name = "allowed_drop_location")
    private String allowedDropLocation;

    public Cab() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getCabType() { return cabType; }
    public void setCabType(String cabType) { this.cabType = cabType; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }
    
    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }
    
    public String getDriverEmail() { return driverEmail; }
    public void setDriverEmail(String driverEmail) { this.driverEmail = driverEmail; }
    
    public Integer getSeatingCapacity() { return seatingCapacity; }
    public void setSeatingCapacity(Integer seatingCapacity) { 
        this.seatingCapacity = seatingCapacity;
        // Initialize availableSeats when seatingCapacity is set
        if (this.availableSeats == null) {
            this.availableSeats = seatingCapacity;
        }
    }
    
    public Integer getAvailableSeats() { return availableSeats; }
    public void setAvailableSeats(Integer availableSeats) { this.availableSeats = availableSeats; }
    
    public String getAllowedPickupLocation() { return allowedPickupLocation; }
    public void setAllowedPickupLocation(String allowedPickupLocation) { this.allowedPickupLocation = allowedPickupLocation; }
    
    public String getAllowedDropLocation() { return allowedDropLocation; }
    public void setAllowedDropLocation(String allowedDropLocation) { this.allowedDropLocation = allowedDropLocation; }
}
