package com.ledgerflow.service;

import com.ledgerflow.model.AnomalyFlag;
import com.ledgerflow.model.Expense;
import com.ledgerflow.model.enums.ExpenseStatus;
import com.ledgerflow.repository.AnomalyFlagRepository;
import com.ledgerflow.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnomalyDetectionService {

    private final AnomalyFlagRepository anomalyFlagRepository;
    private final ExpenseRepository expenseRepository;

    @Value("${app.openai.api-key:}")
    private String openaiApiKey;

    @Value("${app.openai.model:gpt-4o-mini}")
    private String model;

    @Async
    public void analyzeExpense(Expense expense) {
        if (openaiApiKey == null || openaiApiKey.isBlank()) {
            log.info("OpenAI API key not configured — skipping anomaly detection for expense {}", expense.getId());
            // Fallback: flag expenses over $2000 as potentially anomalous
            if (expense.getAmount().doubleValue() > 2000) {
                flagExpense(expense, "High-value expense exceeding $2,000 threshold", 0.72);
            }
            return;
        }

        try {
            String prompt = String.format(
                "Analyze this expense for anomalies. Reply with JSON: {\"anomalous\": true/false, \"risk_score\": 0.0-1.0, \"reason\": \"...\"}\n" +
                "Title: %s\nDescription: %s\nAmount: $%.2f\nCategory: %s",
                expense.getTitle(), expense.getDescription(),
                expense.getAmount().doubleValue(), expense.getCategory()
            );

            RestTemplate rest = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(openaiApiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> body = Map.of(
                "model", model,
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "temperature", 0.1
            );

            ResponseEntity<Map> response = rest.exchange(
                "https://api.openai.com/v1/chat/completions",
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                Map.class
            );

            if (response.getBody() != null) {
                var choices = (List<Map>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    var message = (Map) choices.get(0).get("message");
                    String content = (String) message.get("content");
                    log.info("Anomaly check for expense {}: {}", expense.getId(), content);

                    if (content.contains("\"anomalous\": true") || content.contains("\"anomalous\":true")) {
                        double score = 0.75;
                        flagExpense(expense, content, score);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Anomaly detection failed for expense {}: {}", expense.getId(), e.getMessage());
        }
    }

    private void flagExpense(Expense expense, String reason, double riskScore) {
        AnomalyFlag flag = AnomalyFlag.builder()
                .expense(expense)
                .reason(reason)
                .riskScore(riskScore)
                .resolved(false)
                .build();
        anomalyFlagRepository.save(flag);
        expense.setStatus(ExpenseStatus.FLAGGED);
        expenseRepository.save(expense);
        log.info("Expense {} flagged with risk score {}", expense.getId(), riskScore);
    }
}
