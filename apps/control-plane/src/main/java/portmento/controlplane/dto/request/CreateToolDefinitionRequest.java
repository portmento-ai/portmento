package portmento.controlplane.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
public class CreateToolDefinitionRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String displayName;

    @NotBlank
    private String description;

    private List<String> categories;

    @NotNull
    private Map<String, Object> inputSchema;

    private Map<String, Object> outputSchema;

    private String effect;

    private String confirmationPolicy;

    private String githubRef;

    private String runningLabel;

    private Map<String, Object> upstreamSchema;

    private Map<String, Object> mappingSchema;
}
