package com.ledgerflow.controller;

import com.ledgerflow.dto.ExpenseRequest;
import com.ledgerflow.dto.ExpenseResponse;
import com.ledgerflow.model.User;
import com.ledgerflow.service.AuthService;
import com.ledgerflow.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;
    private final AuthService authService;

    @PostMapping
    public ResponseEntity<ExpenseResponse> submit(@Valid @RequestBody ExpenseRequest req) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(expenseService.submit(req, user));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ExpenseResponse>> myExpenses() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(expenseService.getByUser(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExpenseResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(expenseService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getAll() {
        return ResponseEntity.ok(expenseService.getAll());
    }
}
