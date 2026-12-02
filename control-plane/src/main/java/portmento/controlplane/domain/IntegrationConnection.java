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
import java.util.Map;

@Getter
@Setter
@Entity
@Table(name = "integration_connections")
public class IntegrationConnection {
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
    @Column(name = "name", nullable = false, length = Integer.MAX_VALUE)
    private String name;

    @NotNull
    @ColumnDefault("'http'")
    @Column(name = "connection_type", nullable = false, length = Integer.MAX_VALUE)
    private String connectionType;

    @NotNull
    @ColumnDefault("'{}'")
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "config", nullable = false)
    private Map<String, Object> config;

    @Column(name = "base_url", length = Integer.MAX_VALUE)
    private String baseUrl;

    @NotNull
    @ColumnDefault("'passthrough_bearer'")
    @Column(name = "auth_mode", nullable = false, length = Integer.MAX_VALUE)
    private String authMode;

    @NotNull
    @ColumnDefault("'Authorization'")
    @Column(name = "auth_header_name", nullable = false, length = Integer.MAX_VALUE)
    private String authHeaderName;

    @NotNull
    @ColumnDefault("'Bearer'")
    @Column(name = "auth_prefix", nullable = false, length = Integer.MAX_VALUE)
    private String authPrefix;

    @NotNull
    @ColumnDefault("'{}'")
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "default_headers", nullable = false)
    private Map<String, Object> defaultHeaders;

    @NotNull
    @ColumnDefault("30000")
    @Column(name = "default_timeout_ms", nullable = false)
    private Integer defaultTimeoutMs;

    @NotNull
    @ColumnDefault("true")
    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @NotNull
    @ColumnDefault("now()")
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;


}