package com.ledgerflow.repository;

import com.ledgerflow.model.AnomalyFlag;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AnomalyFlagRepository extends JpaRepository<AnomalyFlag, Long> {
    Optional<AnomalyFlag> findByExpenseId(Long expenseId);
    List<AnomalyFlag> findByResolvedFalse();
    long countByResolvedFalse();
}
