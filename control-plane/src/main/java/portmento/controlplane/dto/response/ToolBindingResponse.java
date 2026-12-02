package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@Builder
public class ToolBindingResponse {

    private String nanoId;
    private String integrationConnectionNanoId;
    private String integrationConnectionName;
    private String httpMethod;
    private String pathTemplate;
    private String mcpToolName;
    private String sqlQuery;
    private Integer timeoutMs;
    private Boolean isActive;
    private Integer version;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
