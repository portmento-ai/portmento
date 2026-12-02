package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.ScenarioVersion;

import java.util.List;
import java.util.Optional;

public interface ScenarioVersionRepository extends JpaRepository<ScenarioVersion, Integer> {

    @Query("""
            select sv
            from ScenarioVersion sv
            join fetch sv.scenario s
            join fetch sv.tenant t
            left join fetch sv.createdBy u
            where s.nanoId = :scenarioNanoId
            and t.nanoId = :tenantNanoId
            order by sv.version desc
            """)
    List<ScenarioVersion> findAllByScenarioNanoIdAndTenantNanoId(String scenarioNanoId, String tenantNanoId);

    @Query("""
            select sv
            from ScenarioVersion sv
            join fetch sv.scenario s
            join fetch sv.tenant t
            left join fetch sv.createdBy u
            where sv.nanoId = :nanoId
            and t.nanoId = :tenantNanoId
            """)
    Optional<ScenarioVersion> findByNanoIdAndTenantNanoId(String nanoId, String tenantNanoId);

}
