package com.ledgerflow.model;

import com.ledgerflow.model.enums.ReimbursementMethod;
import com.ledgerflow.model.enums.ReimbursementStatus;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "reimbursements")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Reimbursement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expense_id", nullable = false)
    private Expense expense;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by", nullable = false)
    private User processedBy;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReimbursementMethod method;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReimbursementStatus status;

    private LocalDateTime processedAt;

    @PrePersist
    void onCreate() {
        this.processedAt = LocalDateTime.now();
        if (this.status == null) this.status = ReimbursementStatus.PENDING;
    }
}
