package portmento.controlplane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import portmento.controlplane.customdbtypes.JsonNodeConverter;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

@Getter
@Setter
@Entity
@Table(name = "scenario_versions")
public class ScenarioVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "nano_id", nullable = false)
    private String nanoId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_id", nullable = false)
    private Scenario scenario;

    @Column(nullable = false)
    private Integer version;

    @Column(nullable = false)
    private String name;

    @Column
    private String description;

    @Column
    private String persona;

    @Column
    private String category;

    @Column(name = "tags", columnDefinition = "text[]")
    private String[] tags;

    @Column(name = "input_type", nullable = false)
    private String inputType;

    @Column(name = "conversation_turns", columnDefinition = "jsonb", nullable = false)
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode conversationTurns;

    @Column(name = "preconditions", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode preconditions;

    @Column(name = "expected_outcome", columnDefinition = "jsonb")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode expectedOutcome;

    @Column(name = "expected_tools", columnDefinition = "text[]")
    private String[] expectedTools;

    @Column(name = "forbidden_tools", columnDefinition = "text[]")
    private String[] forbiddenTools;

    @Column(name = "side_effect_policy")
    private String sideEffectPolicy;

    @Column
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;
}
