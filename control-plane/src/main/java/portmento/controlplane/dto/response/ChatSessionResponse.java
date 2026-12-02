package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

@Getter
@Builder
public class ChatSessionResponse {

    private String sessionId;
    private String tenantNanoId;
    private String agentNanoId;
    private String endUserNanoId;
    private String sessionType;
    private String userId;
    private String model;
    private String modelProvider;
    private JsonNode sessionData;
    private JsonNode agentData;
    private JsonNode teamData;
    private JsonNode workflowData;
    private JsonNode metadata;
    private JsonNode runs;
    private JsonNode summary;
    private Long createdAt;
    private Long updatedAt;
    private OffsetDateTime metadataCreatedAt;
}
