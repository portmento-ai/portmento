package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateEvalRunRequest {

    private String name;

    @NotBlank(message = "agentNanoId is required")
    private String agentNanoId;

    private String scenarioSetNanoId;

    @NotBlank(message = "environment is required")
    private String environment;

    @NotBlank(message = "triggerSource is required")
    private String triggerSource;

    private String compareRunNanoId;
    private String createdByUserNanoId;
}
