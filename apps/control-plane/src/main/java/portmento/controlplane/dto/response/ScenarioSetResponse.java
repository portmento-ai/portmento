package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Builder
public class ScenarioSetResponse {

    private String nanoId;
    private String name;
    private String description;
    private Integer version;
    private String ownerNanoId;
    private String ownerName;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private List<ScenarioSetMemberResponse> members;

    @Getter
    @Builder
    public static class ScenarioSetMemberResponse {
        private String scenarioVersionNanoId;
        private String scenarioNanoId;
        private String scenarioName;
        private Integer scenarioVersion;
        private String inputType;
        private Integer sortOrder;
    }
}
