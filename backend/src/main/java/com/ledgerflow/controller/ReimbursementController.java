package com.ledgerflow.controller;

import com.ledgerflow.model.Reimbursement;
import com.ledgerflow.model.User;
import com.ledgerflow.service.AuthService;
import com.ledgerflow.service.ReimbursementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reimbursements")
@RequiredArgsConstructor
public class ReimbursementController {

    private final ReimbursementService reimbursementService;
    private final AuthService authService;

    @PostMapping("/{expenseId}")
    public ResponseEntity<Map<String, String>> process(@PathVariable Long expenseId) {
        User user = authService.getCurrentUser();
        reimbursementService.process(expenseId, user);
        return ResponseEntity.ok(Map.of("message", "Reimbursement processed"));
    }

    @GetMapping
    public ResponseEntity<List<Reimbursement>> getAll() {
        return ResponseEntity.ok(reimbursementService.getAll());
    }
}
