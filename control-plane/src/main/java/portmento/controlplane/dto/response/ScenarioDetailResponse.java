package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Builder
public class ScenarioDetailResponse {

    private String nanoId;
    private String name;
    private String description;
    private String status;
    private String persona;
    private String category;
    private List<String> tags;
    private Integer version;
    private String agentNanoId;
    private String agentName;
    private String ownerNanoId;
    private String ownerName;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private ScenarioVersionResponse latestVersion;
}
