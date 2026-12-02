package portmento.controlplane.mappers;

import org.springframework.stereotype.Component;
import portmento.controlplane.domain.EvalRun;
import portmento.controlplane.dto.response.EvalRunResponse;

@Component
public class EvalRunMapper {

    public EvalRunResponse toResponse(EvalRun evalRun) {
        return EvalRunResponse.builder()
                .nanoId(evalRun.getNanoId())
                .name(evalRun.getName())
                .agentNanoId(evalRun.getAgent().getNanoId())
                .agentName(evalRun.getAgent().getName())
                .scenarioSetNanoId(evalRun.getScenarioSet() != null ? evalRun.getScenarioSet().getNanoId() : null)
                .scenarioSetName(evalRun.getScenarioSet() != null ? evalRun.getScenarioSet().getName() : null)
                .scenarioSetVersion(evalRun.getScenarioSetVersion())
                .environment(evalRun.getEnvironment())
                .triggerSource(evalRun.getTriggerSource())
                .status(evalRun.getStatus())
                .totalScenarios(evalRun.getTotalScenarios())
                .passed(evalRun.getPassed())
                .failed(evalRun.getFailed())
                .needsReview(evalRun.getNeedsReview())
                .humanReviewedCount(evalRun.getHumanReviewedCount())
                .avgLatencyMs(evalRun.getAvgLatencyMs())
                .totalToolErrors(evalRun.getTotalToolErrors())
                .totalTokens(evalRun.getTotalTokens())
                .totalCostCents(evalRun.getTotalCostCents())
                .startedAt(evalRun.getStartedAt())
                .finishedAt(evalRun.getFinishedAt())
                .durationMs(evalRun.getDurationMs())
                .compareRunNanoId(evalRun.getCompareRun() != null ? evalRun.getCompareRun().getNanoId() : null)
                .createdAt(evalRun.getCreatedAt())
                .build();
    }
}
