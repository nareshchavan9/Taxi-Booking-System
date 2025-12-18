package com.taxi.booking.repository;

import com.taxi.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByEmployeeId(Long employeeId);
    List<Booking> findByCabId(Long cabId);
}
