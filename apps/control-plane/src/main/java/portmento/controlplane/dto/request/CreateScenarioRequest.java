package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import tools.jackson.databind.JsonNode;

import java.util.List;

@Getter
@Setter
public class CreateScenarioRequest {

    @NotBlank(message = "agentNanoId is required")
    private String agentNanoId;

    @NotBlank(message = "name is required")
    private String name;

    private String description;
    private String persona;
    private String category;
    private List<String> tags;

    @NotBlank(message = "inputType is required")
    private String inputType;

    @NotNull(message = "conversationTurns is required")
    private JsonNode conversationTurns;

    private JsonNode preconditions;
    private JsonNode expectedOutcome;
    private List<String> expectedTools;
    private List<String> forbiddenTools;
    private String sideEffectPolicy;
    private String notes;
    private String createdByUserNanoId;
}
