package com.ledgerflow.service;

import com.ledgerflow.dto.ExpenseRequest;
import com.ledgerflow.dto.ExpenseResponse;
import com.ledgerflow.exception.ResourceNotFoundException;
import com.ledgerflow.model.Expense;
import com.ledgerflow.model.User;
import com.ledgerflow.model.enums.ExpenseStatus;
import com.ledgerflow.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final AnomalyDetectionService anomalyService;

    @Transactional
    public ExpenseResponse submit(ExpenseRequest req, User user) {
        Expense expense = Expense.builder()
                .user(user)
                .title(req.getTitle())
                .description(req.getDescription())
                .amount(req.getAmount())
                .category(req.getCategory())
                .receiptUrl(req.getReceiptUrl())
                .status(ExpenseStatus.PENDING)
                .build();
        expense = expenseRepository.save(expense);

        // Async anomaly detection
        anomalyService.analyzeExpense(expense);

        return ExpenseResponse.from(expense);
    }

    public ExpenseResponse getById(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));
        return ExpenseResponse.from(expense);
    }

    public List<ExpenseResponse> getByUser(Long userId) {
        return expenseRepository.findByUserIdOrderBySubmittedAtDesc(userId)
                .stream().map(ExpenseResponse::from).toList();
    }

    public List<ExpenseResponse> getAll() {
        return expenseRepository.findAllByOrderBySubmittedAtDesc()
                .stream().map(ExpenseResponse::from).toList();
    }

    public List<ExpenseResponse> getPending() {
        return expenseRepository.findByStatusOrderBySubmittedAtDesc(ExpenseStatus.PENDING)
                .stream().map(ExpenseResponse::from).toList();
    }

    @Transactional
    public void updateStatus(Long id, ExpenseStatus status) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));
        expense.setStatus(status);
        expenseRepository.save(expense);
    }

    public Expense getEntityById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));
    }
}
