package com.ledgerflow.controller;

import com.ledgerflow.dto.DashboardStats;
import com.ledgerflow.model.User;
import com.ledgerflow.service.AuthService;
import com.ledgerflow.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthService authService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(dashboardService.getStatsForUser(user.getId()));
    }

    @GetMapping("/admin")
    public ResponseEntity<DashboardStats> getAdminStats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }
}
