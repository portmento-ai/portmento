package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

@Getter
@Builder
public class EvalScenarioResultDetailResponse {

    private String nanoId;
    private String evalRunNanoId;
    private String scenarioVersionNanoId;
    private String scenarioNanoId;
    private String scenarioName;
    private Integer scenarioVersion;
    private String persona;
    private String inputType;
    private String verdict;
    private Boolean outputCorrectness;
    private Boolean toolCorrectness;
    private JsonNode conversationTranscript;
    private String finalResponse;
    private JsonNode actualToolsCalled;
    private Integer toolErrors;
    private Integer latencyMs;
    private Integer tokensUsed;
    private Integer costCents;
    private String errorCode;
    private String errorMessage;
    private String traceId;
    private String reviewStatus;
    private Integer reviewScore;
    private String reviewNotes;
    private String reviewedByNanoId;
    private String reviewedByName;
    private OffsetDateTime reviewedAt;
    private OffsetDateTime startedAt;
    private OffsetDateTime finishedAt;
    private OffsetDateTime createdAt;
}
