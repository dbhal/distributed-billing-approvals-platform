package com.ledgerflow.dto;

import com.ledgerflow.model.enums.ExpenseCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ExpenseRequest {
    @NotBlank
    private String title;
    private String description;
    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;
    @NotNull
    private ExpenseCategory category;
    private String receiptUrl;
}
