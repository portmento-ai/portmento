package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@Builder
public class IntegrationConnectionResponse {

    private String nanoId;
    private String name;
    private String connectionType;
    private String baseUrl;
    private String authMode;
    private Boolean isActive;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
