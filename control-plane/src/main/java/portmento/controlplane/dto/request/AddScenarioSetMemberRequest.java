package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddScenarioSetMemberRequest {

    @NotBlank(message = "scenarioVersionNanoId is required")
    private String scenarioVersionNanoId;
}
