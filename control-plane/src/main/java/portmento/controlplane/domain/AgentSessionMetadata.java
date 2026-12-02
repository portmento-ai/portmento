package portmento.controlplane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@Entity
@Table(name = "agent_sessions_metadata")
public class AgentSessionMetadata {

    @Id
    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id", nullable = false)
    private Agent agent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "end_user_id", nullable = false)
    private EndUser endUser;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column
    private String model;

    @Column(name = "model_provider")
    private String modelProvider;
}
