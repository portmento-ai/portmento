package portmento.controlplane.domain;

import jakarta.persistence.Convert;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import portmento.controlplane.customdbtypes.JsonNodeConverter;
import tools.jackson.databind.JsonNode;

@Getter
@Setter
@Entity
@Table(name = "agent_sessions")
public class AgentSession {

    @Id
    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @Column(name = "session_type", nullable = false)
    private String sessionType;

    @Column(name = "agent_id")
    private String agentId;

    @Column(name = "user_id")
    private String userId;

    @Column(name = "session_data", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode sessionData;

    @Column(name = "agent_data", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode agentData;

    @Column(name = "team_data", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode teamData;

    @Column(name = "workflow_data", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode workflowData;

    @Column(name = "metadata", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode metadata;

    @Column(name = "runs", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode runs;

    @Column(name = "summary", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode summary;

    @Column(name = "created_at", nullable = false)
    private Long createdAt;

    @Column(name = "updated_at")
    private Long updatedAt;
    @Column(name = "team_id", length = Integer.MAX_VALUE)
    private String teamId;
    @Column(name = "workflow_id", length = Integer.MAX_VALUE)
    private String workflowId;
}
