package com.ledgerflow.controller;

import com.ledgerflow.dto.ApprovalRequest;
import com.ledgerflow.model.Approval;
import com.ledgerflow.model.User;
import com.ledgerflow.service.ApprovalService;
import com.ledgerflow.service.AuthService;
import com.ledgerflow.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;
    private final ExpenseService expenseService;
    private final AuthService authService;

    @GetMapping("/pending")
    public ResponseEntity<?> getPending() {
        return ResponseEntity.ok(expenseService.getPending());
    }

    @PostMapping("/{expenseId}")
    public ResponseEntity<Map<String, String>> approve(
            @PathVariable Long expenseId,
            @Valid @RequestBody ApprovalRequest req) {
        User approver = authService.getCurrentUser();
        approvalService.processApproval(expenseId, req, approver);
        return ResponseEntity.ok(Map.of("message", "Approval processed successfully"));
    }

    @GetMapping("/{expenseId}/history")
    public ResponseEntity<List<Approval>> getHistory(@PathVariable Long expenseId) {
        return ResponseEntity.ok(approvalService.getByExpense(expenseId));
    }
}
