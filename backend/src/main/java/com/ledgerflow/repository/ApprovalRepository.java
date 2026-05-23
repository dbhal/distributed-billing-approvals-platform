package com.ledgerflow.repository;

import com.ledgerflow.model.Approval;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApprovalRepository extends JpaRepository<Approval, Long> {
    List<Approval> findByExpenseIdOrderByTierAsc(Long expenseId);
    boolean existsByExpenseIdAndTier(Long expenseId, int tier);
}
