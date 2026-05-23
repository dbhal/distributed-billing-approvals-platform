package com.ledgerflow.dto;

import com.ledgerflow.model.enums.ApprovalDecision;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ApprovalRequest {
    @NotNull
    private ApprovalDecision decision;
    private String comment;
}
