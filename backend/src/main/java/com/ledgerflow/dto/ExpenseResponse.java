package com.ledgerflow.dto;

import com.ledgerflow.model.Expense;
import com.ledgerflow.model.enums.ExpenseCategory;
import com.ledgerflow.model.enums.ExpenseStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ExpenseResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal amount;
    private ExpenseCategory category;
    private ExpenseStatus status;
    private String receiptUrl;
    private String submittedBy;
    private String submitterEmail;
    private LocalDateTime submittedAt;
    private LocalDateTime updatedAt;

    public static ExpenseResponse from(Expense e) {
        ExpenseResponse r = new ExpenseResponse();
        r.setId(e.getId());
        r.setTitle(e.getTitle());
        r.setDescription(e.getDescription());
        r.setAmount(e.getAmount());
        r.setCategory(e.getCategory());
        r.setStatus(e.getStatus());
        r.setReceiptUrl(e.getReceiptUrl());
        r.setSubmittedBy(e.getUser().getFullName());
        r.setSubmitterEmail(e.getUser().getEmail());
        r.setSubmittedAt(e.getSubmittedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}
