package portmento.controlplane.mappers;

import org.springframework.stereotype.Component;
import portmento.controlplane.domain.Scenario;
import portmento.controlplane.domain.ScenarioSet;
import portmento.controlplane.domain.ScenarioSetMember;
import portmento.controlplane.domain.ScenarioVersion;
import portmento.controlplane.dto.response.ScenarioDetailResponse;
import portmento.controlplane.dto.response.ScenarioResponse;
import portmento.controlplane.dto.response.ScenarioSetResponse;
import portmento.controlplane.dto.response.ScenarioVersionResponse;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Component
public class ScenarioMapper {

    public ScenarioResponse toResponse(Scenario scenario) {
        return ScenarioResponse.builder()
                .nanoId(scenario.getNanoId())
                .name(scenario.getName())
                .description(scenario.getDescription())
                .status(scenario.getStatus())
                .persona(scenario.getPersona())
                .category(scenario.getCategory())
                .tags(toList(scenario.getTags()))
                .version(scenario.getVersion())
                .agentNanoId(scenario.getAgent() != null ? scenario.getAgent().getNanoId() : null)
                .agentName(scenario.getAgent() != null ? scenario.getAgent().getName() : null)
                .ownerNanoId(scenario.getCreatedBy() != null ? scenario.getCreatedBy().getNanoId() : null)
                .ownerName(scenario.getCreatedBy() != null ? scenario.getCreatedBy().getFullName() : null)
                .createdAt(scenario.getCreatedAt())
                .updatedAt(scenario.getUpdatedAt())
                .build();
    }

    public ScenarioDetailResponse toDetailResponse(Scenario scenario, ScenarioVersion latestVersion) {
        return ScenarioDetailResponse.builder()
                .nanoId(scenario.getNanoId())
                .name(scenario.getName())
                .description(scenario.getDescription())
                .status(scenario.getStatus())
                .persona(scenario.getPersona())
                .category(scenario.getCategory())
                .tags(toList(scenario.getTags()))
                .version(scenario.getVersion())
                .agentNanoId(scenario.getAgent() != null ? scenario.getAgent().getNanoId() : null)
                .agentName(scenario.getAgent() != null ? scenario.getAgent().getName() : null)
                .ownerNanoId(scenario.getCreatedBy() != null ? scenario.getCreatedBy().getNanoId() : null)
                .ownerName(scenario.getCreatedBy() != null ? scenario.getCreatedBy().getFullName() : null)
                .createdAt(scenario.getCreatedAt())
                .updatedAt(scenario.getUpdatedAt())
                .latestVersion(toVersionResponse(latestVersion))
                .build();
    }

    public ScenarioVersionResponse toVersionResponse(ScenarioVersion version) {
        return ScenarioVersionResponse.builder()
                .nanoId(version.getNanoId())
                .version(version.getVersion())
                .name(version.getName())
                .description(version.getDescription())
                .persona(version.getPersona())
                .category(version.getCategory())
                .tags(toList(version.getTags()))
                .inputType(version.getInputType())
                .conversationTurns(version.getConversationTurns())
                .preconditions(version.getPreconditions())
                .expectedOutcome(version.getExpectedOutcome())
                .expectedTools(toList(version.getExpectedTools()))
                .forbiddenTools(toList(version.getForbiddenTools()))
                .sideEffectPolicy(version.getSideEffectPolicy())
                .notes(version.getNotes())
                .createdByNanoId(version.getCreatedBy() != null ? version.getCreatedBy().getNanoId() : null)
                .createdByName(version.getCreatedBy() != null ? version.getCreatedBy().getFullName() : null)
                .createdAt(version.getCreatedAt())
                .build();
    }

    public ScenarioSetResponse toSetResponse(ScenarioSet scenarioSet, List<ScenarioSetMember> members) {
        List<ScenarioSetResponse.ScenarioSetMemberResponse> memberResponses = members.stream()
                .map(m -> ScenarioSetResponse.ScenarioSetMemberResponse.builder()
                        .scenarioVersionNanoId(m.getScenarioVersion().getNanoId())
                        .scenarioNanoId(m.getScenarioVersion().getScenario().getNanoId())
                        .scenarioName(m.getScenarioVersion().getName())
                        .scenarioVersion(m.getScenarioVersion().getVersion())
                        .inputType(m.getScenarioVersion().getInputType())
                        .sortOrder(m.getSortOrder())
                        .build())
                .toList();

        return ScenarioSetResponse.builder()
                .nanoId(scenarioSet.getNanoId())
                .name(scenarioSet.getName())
                .description(scenarioSet.getDescription())
                .version(scenarioSet.getVersion())
                .ownerNanoId(scenarioSet.getCreatedBy() != null ? scenarioSet.getCreatedBy().getNanoId() : null)
                .ownerName(scenarioSet.getCreatedBy() != null ? scenarioSet.getCreatedBy().getFullName() : null)
                .createdAt(scenarioSet.getCreatedAt())
                .updatedAt(scenarioSet.getUpdatedAt())
                .members(memberResponses)
                .build();
    }

    private List<String> toList(String[] array) {
        if (array == null) {
            return Collections.emptyList();
        }
        return Arrays.asList(array);
    }
}
