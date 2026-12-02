package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@Builder
public class EvalScenarioResultResponse {

    private String nanoId;
    private String scenarioVersionNanoId;
    private String scenarioNanoId;
    private String scenarioName;
    private Integer scenarioVersion;
    private String persona;
    private String inputType;
    private String verdict;
    private String reviewStatus;
    private Boolean outputCorrectness;
    private Boolean toolCorrectness;
    private Integer toolErrors;
    private Integer latencyMs;
    private Integer costCents;
    private Integer reviewScore;
    private String reviewedByNanoId;
    private String reviewedByName;
    private OffsetDateTime reviewedAt;
    private OffsetDateTime startedAt;
    private OffsetDateTime finishedAt;
    private OffsetDateTime createdAt;
}
