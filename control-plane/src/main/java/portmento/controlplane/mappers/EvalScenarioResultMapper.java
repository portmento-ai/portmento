package portmento.controlplane.mappers;

import org.springframework.stereotype.Component;
import portmento.controlplane.domain.EvalReviewLog;
import portmento.controlplane.domain.EvalScenarioResult;
import portmento.controlplane.dto.response.EvalReviewLogResponse;
import portmento.controlplane.dto.response.EvalScenarioResultDetailResponse;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;

@Component
public class EvalScenarioResultMapper {

    public EvalScenarioResultResponse toResponse(EvalScenarioResult result) {
        return EvalScenarioResultResponse.builder()
                .nanoId(result.getNanoId())
                .scenarioVersionNanoId(result.getScenarioVersion().getNanoId())
                .scenarioNanoId(result.getScenarioVersion().getScenario().getNanoId())
                .scenarioName(result.getScenarioVersion().getName())
                .scenarioVersion(result.getScenarioVersion().getVersion())
                .persona(result.getScenarioVersion().getPersona())
                .inputType(result.getScenarioVersion().getInputType())
                .verdict(result.getVerdict())
                .reviewStatus(result.getReviewStatus())
                .outputCorrectness(result.getOutputCorrectness())
                .toolCorrectness(result.getToolCorrectness())
                .toolErrors(result.getToolErrors())
                .latencyMs(result.getLatencyMs())
                .costCents(result.getCostCents())
                .reviewScore(result.getReviewScore())
                .reviewedByNanoId(result.getReviewedBy() != null ? result.getReviewedBy().getNanoId() : null)
                .reviewedByName(result.getReviewedBy() != null ? result.getReviewedBy().getFullName() : null)
                .reviewedAt(result.getReviewedAt())
                .startedAt(result.getStartedAt())
                .finishedAt(result.getFinishedAt())
                .createdAt(result.getCreatedAt())
                .build();
    }

    public EvalScenarioResultDetailResponse toDetailResponse(EvalScenarioResult result) {
        return EvalScenarioResultDetailResponse.builder()
                .nanoId(result.getNanoId())
                .evalRunNanoId(result.getEvalRun().getNanoId())
                .scenarioVersionNanoId(result.getScenarioVersion().getNanoId())
                .scenarioNanoId(result.getScenarioVersion().getScenario().getNanoId())
                .scenarioName(result.getScenarioVersion().getName())
                .scenarioVersion(result.getScenarioVersion().getVersion())
                .persona(result.getScenarioVersion().getPersona())
                .inputType(result.getScenarioVersion().getInputType())
                .verdict(result.getVerdict())
                .outputCorrectness(result.getOutputCorrectness())
                .toolCorrectness(result.getToolCorrectness())
                .conversationTranscript(result.getConversationTranscript())
                .finalResponse(result.getFinalResponse())
                .actualToolsCalled(result.getActualToolsCalled())
                .toolErrors(result.getToolErrors())
                .latencyMs(result.getLatencyMs())
                .tokensUsed(result.getTokensUsed())
                .costCents(result.getCostCents())
                .errorCode(result.getErrorCode())
                .errorMessage(result.getErrorMessage())
                .traceId(result.getTraceId())
                .reviewStatus(result.getReviewStatus())
                .reviewScore(result.getReviewScore())
                .reviewNotes(result.getReviewNotes())
                .reviewedByNanoId(result.getReviewedBy() != null ? result.getReviewedBy().getNanoId() : null)
                .reviewedByName(result.getReviewedBy() != null ? result.getReviewedBy().getFullName() : null)
                .reviewedAt(result.getReviewedAt())
                .startedAt(result.getStartedAt())
                .finishedAt(result.getFinishedAt())
                .createdAt(result.getCreatedAt())
                .build();
    }

    public EvalReviewLogResponse toReviewLogResponse(EvalReviewLog log) {
        return EvalReviewLogResponse.builder()
                .id(log.getId())
                .action(log.getAction())
                .oldReviewStatus(log.getOldReviewStatus())
                .newReviewStatus(log.getNewReviewStatus())
                .oldScore(log.getOldScore())
                .newScore(log.getNewScore())
                .notes(log.getNotes())
                .reviewedByNanoId(log.getReviewedBy().getNanoId())
                .reviewedByName(log.getReviewedBy().getFullName())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
