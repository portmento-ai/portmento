package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Builder
public class ScenarioVersionResponse {

    private String nanoId;
    private Integer version;
    private String name;
    private String description;
    private String persona;
    private String category;
    private List<String> tags;
    private String inputType;
    private JsonNode conversationTurns;
    private JsonNode preconditions;
    private JsonNode expectedOutcome;
    private List<String> expectedTools;
    private List<String> forbiddenTools;
    private String sideEffectPolicy;
    private String notes;
    private String createdByNanoId;
    private String createdByName;
    private OffsetDateTime createdAt;
}
