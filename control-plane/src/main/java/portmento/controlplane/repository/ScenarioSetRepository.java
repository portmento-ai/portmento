package portmento.controlplane.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.ScenarioSet;

import java.util.Optional;

public interface ScenarioSetRepository extends JpaRepository<ScenarioSet, Integer> {

    @Query("""
            select ss
            from ScenarioSet ss
            join fetch ss.tenant t
            left join fetch ss.createdBy u
            where t.nanoId = :tenantNanoId
            and ss.isActive = true
            order by ss.updatedAt desc nulls last, ss.createdAt desc
            """)
    Page<ScenarioSet> findAllByTenantNanoId(String tenantNanoId, Pageable pageable);

    @Query("""
            select ss
            from ScenarioSet ss
            join fetch ss.tenant t
            left join fetch ss.createdBy u
            where t.nanoId = :tenantNanoId
            and ss.nanoId = :nanoId
            and ss.isActive = true
            """)
    Optional<ScenarioSet> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);
}
