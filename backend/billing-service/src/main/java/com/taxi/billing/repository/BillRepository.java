package com.taxi.billing.repository;

import com.taxi.billing.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByCompanyId(Long companyId);

    Bill findByCompanyIdAndMonth(Long companyId, String month);

    List<Bill> findByDriverId(Long driverId);
}
