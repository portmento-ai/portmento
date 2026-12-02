package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@Getter
@Builder
public class ToolDefinitionResponse {

    private String nanoId;
    private String name;
    private String displayName;
    private String description;
    private List<String> categories;
    private Map<String, Object> inputSchema;
    private Map<String, Object> outputSchema;
    private String effect;
    private String confirmationPolicy;
    private Boolean isActive;
    private String githubRef;
    private Integer version;
    private String runningLabel;
    private Map<String, Object> upstreamSchema;
    private Map<String, Object> mappingSchema;
    private String createdByNanoId;
    private String createdByName;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private ToolBindingResponse binding;
}
