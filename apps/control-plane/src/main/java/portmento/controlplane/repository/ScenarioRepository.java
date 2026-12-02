package portmento.controlplane.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.Scenario;

import java.util.Optional;

public interface ScenarioRepository extends JpaRepository<Scenario, Integer> {

    @Query("""
            select s
            from Scenario s
            join fetch s.tenant t
            left join fetch s.agent a
            left join fetch s.createdBy u
            where t.nanoId = :tenantNanoId
            and s.isActive = true
            and (cast(:status as String) is null or s.status = :status)
            and (cast(:agentNanoId as String) is null or a.nanoId = :agentNanoId)
            and (cast(:search as String) is null or lower(s.name) like lower(concat('%', cast(:search as String), '%')))
            order by s.updatedAt desc nulls last, s.createdAt desc
            """)
    Page<Scenario> findAllByFilters(String tenantNanoId, String status, String agentNanoId, String search, Pageable pageable);

    @Query("""
            select s
            from Scenario s
            join fetch s.tenant t
            left join fetch s.agent a
            left join fetch s.createdBy u
            where t.nanoId = :tenantNanoId
            and s.nanoId = :nanoId
            and s.isActive = true
            """)
    Optional<Scenario> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);
}
