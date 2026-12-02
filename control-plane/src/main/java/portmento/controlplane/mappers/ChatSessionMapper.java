package portmento.controlplane.mappers;

import org.springframework.stereotype.Component;
import portmento.controlplane.domain.AgentSession;
import portmento.controlplane.domain.AgentSessionMetadata;
import portmento.controlplane.dto.response.ChatSessionResponse;

@Component
public class ChatSessionMapper {

    public ChatSessionResponse toResponse(AgentSession session, AgentSessionMetadata sessionMetadata) {
        return ChatSessionResponse.builder()
                .sessionId(session.getSessionId())
                .tenantNanoId(sessionMetadata.getAgent().getTenant().getNanoId())
                .agentNanoId(sessionMetadata.getAgent().getNanoId())
                .endUserNanoId(sessionMetadata.getEndUser().getNanoId())
                .sessionType(session.getSessionType())
                .userId(session.getUserId())
                .model(resolveModel(sessionMetadata))
                .modelProvider(resolveModelProvider(sessionMetadata))
                .sessionData(session.getSessionData())
                .agentData(session.getAgentData())
                .teamData(session.getTeamData())
                .workflowData(session.getWorkflowData())
                .metadata(session.getMetadata())
                .runs(session.getRuns())
                .summary(session.getSummary())
                .createdAt(session.getCreatedAt())
                .updatedAt(session.getUpdatedAt())
                .metadataCreatedAt(sessionMetadata.getCreatedAt())
                .build();
    }

    private String resolveModel(AgentSessionMetadata sessionMetadata) {
        if (sessionMetadata.getModel() != null && !sessionMetadata.getModel().isBlank()) {
            return sessionMetadata.getModel();
        }
        return sessionMetadata.getAgent().getModel();
    }

    private String resolveModelProvider(AgentSessionMetadata sessionMetadata) {
        if (sessionMetadata.getModelProvider() != null && !sessionMetadata.getModelProvider().isBlank()) {
            return sessionMetadata.getModelProvider();
        }
        return sessionMetadata.getAgent().getModelProvider();
    }
}
