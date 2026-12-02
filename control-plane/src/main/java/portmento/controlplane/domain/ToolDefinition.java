package portmento.controlplane.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@Entity
@Table(name = "tool_definitions")
public class ToolDefinition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @NotNull
    @Column(name = "nano_id", nullable = false, length = Integer.MAX_VALUE)
    private String nanoId;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @NotNull
    @Column(name = "name", nullable = false, columnDefinition = "text")
    private String name;

    @NotNull
    @Column(name = "display_name", nullable = false, columnDefinition = "text")
    private String displayName;

    @NotNull
    @Column(name = "description", nullable = false, length = Integer.MAX_VALUE)
    private String description;

    @ColumnDefault("'{}'")
    @Column(name = "categories")
    private List<String> categories;

    @NotNull
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "input_schema", nullable = false)
    private Map<String, Object> inputSchema;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "output_schema")
    private Map<String, Object> outputSchema;

    @NotNull
    @ColumnDefault("'read'")
    @Column(name = "effect", nullable = false, length = Integer.MAX_VALUE)
    private String effect;

    @NotNull
    @ColumnDefault("'high_risk'")
    @Column(name = "confirmation_policy", nullable = false, length = Integer.MAX_VALUE)
    private String confirmationPolicy;

    @NotNull
    @ColumnDefault("true")
    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @NotNull
    @ColumnDefault("false")
    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted;

    @Column(name = "github_ref", length = Integer.MAX_VALUE)
    private String githubRef;

    @NotNull
    @ColumnDefault("1")
    @Column(name = "version", nullable = false)
    private Integer version;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @NotNull
    @ColumnDefault("now()")
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "upstream_schema")
    private Map<String, Object> upstreamSchema;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "mapping_schema")
    private Map<String, Object> mappingSchema;

    @Column(name = "running_label", length = Integer.MAX_VALUE)
    private String runningLabel;


}