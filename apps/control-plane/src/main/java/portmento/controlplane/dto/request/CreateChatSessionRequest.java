package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import portmento.controlplane.validations.ValidSessionType;
import tools.jackson.databind.JsonNode;

@Getter
@Setter
public class CreateChatSessionRequest {

    @NotBlank(message = "tenantNanoId is required")
    private String tenantNanoId;

    @NotBlank(message = "agentNanoId is required")
    private String agentNanoId;

    @NotBlank(message = "endUserNanoId is required")
    private String endUserNanoId;

    @NotBlank(message = "sessionType is required")
    @ValidSessionType
    private String sessionType;

    private String userId;
    private JsonNode sessionData;
    private JsonNode agentData;
    private JsonNode teamData;
    private JsonNode workflowData;
    private JsonNode metadata;
    private JsonNode runs;
    private JsonNode summary;
    private String model;
    private String modelProvider;
}
