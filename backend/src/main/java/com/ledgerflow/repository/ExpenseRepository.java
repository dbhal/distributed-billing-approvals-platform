package com.ledgerflow.repository;

import com.ledgerflow.model.Expense;
import com.ledgerflow.model.enums.ExpenseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUserIdOrderBySubmittedAtDesc(Long userId);
    List<Expense> findByStatusOrderBySubmittedAtDesc(ExpenseStatus status);
    List<Expense> findAllByOrderBySubmittedAtDesc();
    long countByStatus(ExpenseStatus status);
    long countByUserId(Long userId);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.status = :status")
    BigDecimal sumAmountByStatus(ExpenseStatus status);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId")
    BigDecimal sumAmountByUserId(Long userId);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId AND e.status = :status")
    BigDecimal sumAmountByUserIdAndStatus(Long userId, ExpenseStatus status);
}
