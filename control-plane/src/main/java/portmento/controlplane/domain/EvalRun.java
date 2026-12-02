package portmento.controlplane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@Entity
@Table(name = "eval_runs")
public class EvalRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "nano_id", nullable = false)
    private String nanoId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id", nullable = false)
    private Agent agent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_set_id")
    private ScenarioSet scenarioSet;

    @Column(name = "scenario_set_version")
    private Integer scenarioSetVersion;

    @Column(nullable = false)
    private String environment;

    @Column(name = "trigger_source", nullable = false)
    private String triggerSource;

    @Column(nullable = false)
    private String status;

    @Column(name = "total_scenarios", nullable = false)
    private Integer totalScenarios;

    @Column(nullable = false)
    private Integer passed;

    @Column(nullable = false)
    private Integer failed;

    @Column(name = "needs_review", nullable = false)
    private Integer needsReview;

    @Column(name = "human_reviewed_count", nullable = false)
    private Integer humanReviewedCount;

    @Column(name = "avg_latency_ms")
    private Integer avgLatencyMs;

    @Column(name = "total_tool_errors", nullable = false)
    private Integer totalToolErrors;

    @Column(name = "total_tokens")
    private Integer totalTokens;

    @Column(name = "total_cost_cents")
    private Integer totalCostCents;

    @Column(name = "started_at")
    private OffsetDateTime startedAt;

    @Column(name = "finished_at")
    private OffsetDateTime finishedAt;

    @Column(name = "duration_ms")
    private Integer durationMs;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compare_run_id")
    private EvalRun compareRun;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;
}
