package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.IntegrationConnection;

import java.util.List;
import java.util.Optional;

public interface IntegrationConnectionRepository extends JpaRepository<IntegrationConnection, Integer> {

    @Query("""
            select ic
            from IntegrationConnection ic
            join fetch ic.tenant t
            where t.nanoId = :tenantNanoId
            and ic.isActive = true
            order by ic.name asc
            """)
    List<IntegrationConnection> findAllByTenantNanoId(String tenantNanoId);

    @Query("""
            select ic
            from IntegrationConnection ic
            join fetch ic.tenant t
            where t.nanoId = :tenantNanoId
            and ic.nanoId = :nanoId
            """)
    Optional<IntegrationConnection> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);
}
