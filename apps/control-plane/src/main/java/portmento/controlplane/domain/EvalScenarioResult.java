package portmento.controlplane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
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
import portmento.controlplane.customdbtypes.JsonNodeConverter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

@Getter
@Setter
@Entity
@Table(name = "eval_scenario_results")
public class EvalScenarioResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "nano_id", nullable = false)
    private String nanoId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "eval_run_id", nullable = false)
    private EvalRun evalRun;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_version_id", nullable = false)
    private ScenarioVersion scenarioVersion;

    @Column(nullable = false)
    private String verdict;

    @Column(name = "output_correctness")
    private Boolean outputCorrectness;

    @Column(name = "tool_correctness")
    private Boolean toolCorrectness;

    @Column(name = "conversation_transcript", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode conversationTranscript;

    @Column(name = "final_response")
    private String finalResponse;

    @Column(name = "actual_tools_called", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode actualToolsCalled;

    @Column(name = "tool_errors", nullable = false)
    private Integer toolErrors;

    @Column(name = "latency_ms")
    private Integer latencyMs;

    @Column(name = "tokens_used")
    private Integer tokensUsed;

    @Column(name = "cost_cents")
    private Integer costCents;

    @Column(name = "error_code")
    private String errorCode;

    @Column(name = "error_message")
    private String errorMessage;

    @Column(name = "trace_id")
    private String traceId;

    @Column(name = "review_status", nullable = false)
    private String reviewStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private OffsetDateTime reviewedAt;

    @Column(name = "review_score")
    private Integer reviewScore;

    @Column(name = "review_notes")
    private String reviewNotes;

    @Column(name = "started_at")
    private OffsetDateTime startedAt;

    @Column(name = "finished_at")
    private OffsetDateTime finishedAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;
}
