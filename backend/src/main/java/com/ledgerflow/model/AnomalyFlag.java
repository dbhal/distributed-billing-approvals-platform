package com.ledgerflow.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "anomaly_flags")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AnomalyFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expense_id", nullable = false)
    private Expense expense;

    @Column(columnDefinition = "TEXT")
    private String reason;

    private double riskScore;

    private LocalDateTime flaggedAt;

    private boolean resolved;

    @PrePersist
    void onCreate() {
        this.flaggedAt = LocalDateTime.now();
    }
}
