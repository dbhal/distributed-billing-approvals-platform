package com.ledgerflow.service;

import com.ledgerflow.model.Expense;
import com.ledgerflow.model.Reimbursement;
import com.ledgerflow.model.User;
import com.ledgerflow.model.enums.ExpenseStatus;
import com.ledgerflow.model.enums.ReimbursementMethod;
import com.ledgerflow.model.enums.ReimbursementStatus;
import com.ledgerflow.repository.ReimbursementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReimbursementService {

    private final ReimbursementRepository reimbursementRepository;
    private final ExpenseService expenseService;

    @Transactional
    public Reimbursement process(Long expenseId, User processedBy) {
        Expense expense = expenseService.getEntityById(expenseId);
        if (expense.getStatus() != ExpenseStatus.APPROVED) {
            throw new IllegalArgumentException("Only approved expenses can be reimbursed");
        }

        Reimbursement reimbursement = Reimbursement.builder()
                .expense(expense)
                .processedBy(processedBy)
                .amount(expense.getAmount())
                .method(ReimbursementMethod.DIRECT_DEPOSIT)
                .status(ReimbursementStatus.PROCESSED)
                .build();
        reimbursement = reimbursementRepository.save(reimbursement);

        expenseService.updateStatus(expenseId, ExpenseStatus.REIMBURSED);
        return reimbursement;
    }

    public List<Reimbursement> getAll() {
        return reimbursementRepository.findAllByOrderByProcessedAtDesc();
    }
}
