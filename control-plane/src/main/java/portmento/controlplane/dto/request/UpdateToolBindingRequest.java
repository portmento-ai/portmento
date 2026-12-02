package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateToolBindingRequest {

    @NotBlank
    private String integrationConnectionNanoId;

    private String httpMethod;

    private String pathTemplate;

    private String mcpToolName;

    private String sqlQuery;

    private Integer timeoutMs;
}
