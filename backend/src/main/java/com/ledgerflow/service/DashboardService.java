package com.ledgerflow.service;

import com.ledgerflow.dto.DashboardStats;
import com.ledgerflow.model.enums.ExpenseStatus;
import com.ledgerflow.repository.AnomalyFlagRepository;
import com.ledgerflow.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import java.time.Duration;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ExpenseRepository expenseRepository;
    private final AnomalyFlagRepository anomalyFlagRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final Duration CACHE_TTL = Duration.ofMinutes(5);

    public DashboardStats getStatsForUser(Long userId) {
        String key = "dashboard:user:" + userId;
        DashboardStats cached = (DashboardStats) redisTemplate.opsForValue().get(key);
        if (cached != null) return cached;

        DashboardStats stats = DashboardStats.builder()
                .totalExpenses(expenseRepository.countByUserId(userId))
                .pendingCount(expenseRepository.countByStatus(ExpenseStatus.PENDING))
                .approvedCount(expenseRepository.countByStatus(ExpenseStatus.APPROVED))
                .rejectedCount(expenseRepository.countByStatus(ExpenseStatus.REJECTED))
                .flaggedCount(anomalyFlagRepository.countByResolvedFalse())
                .totalAmount(expenseRepository.sumAmountByUserId(userId))
                .approvedAmount(expenseRepository.sumAmountByUserIdAndStatus(userId, ExpenseStatus.APPROVED))
                .pendingAmount(expenseRepository.sumAmountByUserIdAndStatus(userId, ExpenseStatus.PENDING))
                .build();

        try {
            redisTemplate.opsForValue().set(key, stats, CACHE_TTL);
        } catch (Exception ignored) {}
        return stats;
    }

    public DashboardStats getAdminStats() {
        String key = "dashboard:admin";
        DashboardStats cached = (DashboardStats) redisTemplate.opsForValue().get(key);
        if (cached != null) return cached;

        DashboardStats stats = DashboardStats.builder()
                .totalExpenses(expenseRepository.count())
                .pendingCount(expenseRepository.countByStatus(ExpenseStatus.PENDING))
                .approvedCount(expenseRepository.countByStatus(ExpenseStatus.APPROVED))
                .rejectedCount(expenseRepository.countByStatus(ExpenseStatus.REJECTED))
                .flaggedCount(anomalyFlagRepository.countByResolvedFalse())
                .totalAmount(expenseRepository.sumAmountByStatus(ExpenseStatus.PENDING)
                        .add(expenseRepository.sumAmountByStatus(ExpenseStatus.APPROVED))
                        .add(expenseRepository.sumAmountByStatus(ExpenseStatus.REJECTED))
                        .add(expenseRepository.sumAmountByStatus(ExpenseStatus.REIMBURSED)))
                .approvedAmount(expenseRepository.sumAmountByStatus(ExpenseStatus.APPROVED))
                .pendingAmount(expenseRepository.sumAmountByStatus(ExpenseStatus.PENDING))
                .build();

        try {
            redisTemplate.opsForValue().set(key, stats, CACHE_TTL);
        } catch (Exception ignored) {}
        return stats;
    }
}
