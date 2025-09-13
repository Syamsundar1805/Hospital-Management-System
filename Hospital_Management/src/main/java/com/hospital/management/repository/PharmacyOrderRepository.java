package com.hospital.management.repository;

import com.hospital.management.model.PharmacyOrder;
import com.hospital.management.model.PharmacyOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PharmacyOrderRepository extends MongoRepository<PharmacyOrder, String> {

    Page<PharmacyOrder> findByPatientId(String patientId, Pageable pageable);

    Page<PharmacyOrder> findByStatus(PharmacyOrderStatus status, Pageable pageable);

    List<PharmacyOrder> findTop10ByStatusOrderByUpdatedAtAsc(PharmacyOrderStatus status);
}
