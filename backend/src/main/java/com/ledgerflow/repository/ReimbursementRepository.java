package com.ledgerflow.repository;

import com.ledgerflow.model.Reimbursement;
import com.ledgerflow.model.enums.ReimbursementStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReimbursementRepository extends JpaRepository<Reimbursement, Long> {
    List<Reimbursement> findByStatusOrderByProcessedAtDesc(ReimbursementStatus status);
    List<Reimbursement> findAllByOrderByProcessedAtDesc();
}
