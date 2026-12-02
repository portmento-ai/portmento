package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@Builder
public class EvalRunResponse {

    private String nanoId;
    private String name;
    private String agentNanoId;
    private String agentName;
    private String scenarioSetNanoId;
    private String scenarioSetName;
    private Integer scenarioSetVersion;
    private String environment;
    private String triggerSource;
    private String status;
    private Integer totalScenarios;
    private Integer passed;
    private Integer failed;
    private Integer needsReview;
    private Integer humanReviewedCount;
    private Integer avgLatencyMs;
    private Integer totalToolErrors;
    private Integer totalTokens;
    private Integer totalCostCents;
    private OffsetDateTime startedAt;
    private OffsetDateTime finishedAt;
    private Integer durationMs;
    private String compareRunNanoId;
    private OffsetDateTime createdAt;
}
