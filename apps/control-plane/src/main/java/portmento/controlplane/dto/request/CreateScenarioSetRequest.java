package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateScenarioSetRequest {

    @NotBlank(message = "name is required")
    private String name;

    private String description;
    private String createdByUserNanoId;
}
