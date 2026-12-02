package portmento.controlplane.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "tenant_auth_providers")
public class TenantAuthProvider {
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
    @ColumnDefault("'oidc'")
    @Column(name = "provider_type", nullable = false, length = Integer.MAX_VALUE)
    private String providerType;

    @NotNull
    @Column(name = "issuer_url", nullable = false, length = Integer.MAX_VALUE)
    private String issuerUrl;

    @Column(name = "jwks_url", length = Integer.MAX_VALUE)
    private String jwksUrl;

    @Column(name = "audience", length = Integer.MAX_VALUE)
    private String audience;

    @NotNull
    @ColumnDefault("'{RS256}'")
    @Column(name = "authorized_algs", nullable = false)
    private List<String> authorizedAlgs;

    @NotNull
    @ColumnDefault("'sub'")
    @Column(name = "subject_claim", nullable = false, length = Integer.MAX_VALUE)
    private String subjectClaim;

    @NotNull
    @ColumnDefault("'email'")
    @Column(name = "email_claim", nullable = false, length = Integer.MAX_VALUE)
    private String emailClaim;

    @NotNull
    @ColumnDefault("'name'")
    @Column(name = "name_claim", nullable = false, length = Integer.MAX_VALUE)
    private String nameClaim;

    @Column(name = "tenant_claim", length = Integer.MAX_VALUE)
    private String tenantClaim;

    @Column(name = "tenant_claim_value", length = Integer.MAX_VALUE)
    private String tenantClaimValue;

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