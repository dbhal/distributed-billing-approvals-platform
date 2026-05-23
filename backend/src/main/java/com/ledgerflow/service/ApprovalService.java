package com.ledgerflow.service;

import com.ledgerflow.dto.ApprovalRequest;
import com.ledgerflow.exception.UnauthorizedException;
import com.ledgerflow.model.Approval;
import com.ledgerflow.model.Expense;
import com.ledgerflow.model.User;
import com.ledgerflow.model.enums.ApprovalDecision;
import com.ledgerflow.model.enums.ExpenseStatus;
import com.ledgerflow.model.enums.UserRole;
import com.ledgerflow.repository.ApprovalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRepository approvalRepository;
    private final ExpenseService expenseService;

    private static final BigDecimal FINANCE_THRESHOLD = new BigDecimal("500.00");

    @Transactional
    public Approval processApproval(Long expenseId, ApprovalRequest req, User approver) {
        Expense expense = expenseService.getEntityById(expenseId);

        if (expense.getStatus() != ExpenseStatus.PENDING) {
            throw new IllegalArgumentException("Expense is not in PENDING status");
        }

        int tier = determineTier(approver);
        if (tier == 0) {
            throw new UnauthorizedException("You do not have approval privileges");
        }

        // Check if this tier already approved
        if (approvalRepository.existsByExpenseIdAndTier(expenseId, tier)) {
            throw new IllegalArgumentException("This tier has already reviewed this expense");
        }

        // Tier 1 (manager) must approve before tier 2 (finance)
        if (tier == 2 && !approvalRepository.existsByExpenseIdAndTier(expenseId, 1)) {
            throw new IllegalArgumentException("Manager approval required before finance review");
        }

        Approval approval = Approval.builder()
                .expense(expense)
                .approver(approver)
                .tier(tier)
                .decision(req.getDecision())
                .comment(req.getComment())
                .build();
        approval = approvalRepository.save(approval);

        // Update expense status
        if (req.getDecision() == ApprovalDecision.REJECTED) {
            expenseService.updateStatus(expenseId, ExpenseStatus.REJECTED);
        } else if (req.getDecision() == ApprovalDecision.APPROVED) {
            boolean needsFinance = expense.getAmount().compareTo(FINANCE_THRESHOLD) > 0;
            if (tier == 1 && needsFinance) {
                // Still needs finance approval — status stays PENDING
            } else {
                expenseService.updateStatus(expenseId, ExpenseStatus.APPROVED);
            }
        }

        return approval;
    }

    public List<Approval> getByExpense(Long expenseId) {
        return approvalRepository.findByExpenseIdOrderByTierAsc(expenseId);
    }

    private int determineTier(User approver) {
        return switch (approver.getRole()) {
            case MANAGER -> 1;
            case FINANCE, ADMIN -> 2;
            default -> 0;
        };
    }
}
