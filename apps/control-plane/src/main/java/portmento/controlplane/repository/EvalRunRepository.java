package portmento.controlplane.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.EvalRun;

import java.time.OffsetDateTime;
import java.util.Optional;

public interface EvalRunRepository extends JpaRepository<EvalRun, Integer> {

    @Query("""
            select er
            from EvalRun er
            join fetch er.tenant t
            join fetch er.agent a
            left join fetch er.scenarioSet ss
            left join fetch er.createdBy u
            where t.nanoId = :tenantNanoId
            and (cast(:agentNanoId as String) is null or a.nanoId = :agentNanoId)
            and (cast(:environment as String) is null or er.environment = :environment)
            and (cast(:triggerSource as String) is null or er.triggerSource = :triggerSource)
            and (cast(:status as String) is null or er.status = :status)
            and (cast(:dateFrom as OffsetDateTime) is null or er.startedAt >= :dateFrom)
            and (cast(:dateTo as OffsetDateTime) is null or er.startedAt <= :dateTo)
            order by er.createdAt desc
            """)
    Page<EvalRun> findAllByFilters(String tenantNanoId, String agentNanoId, String environment,
                                   String triggerSource, String status,
                                   OffsetDateTime dateFrom, OffsetDateTime dateTo,
                                   Pageable pageable);

    @Query("""
            select er
            from EvalRun er
            join fetch er.tenant t
            join fetch er.agent a
            left join fetch er.scenarioSet ss
            left join fetch er.createdBy u
            left join fetch er.compareRun cr
            where t.nanoId = :tenantNanoId
            and er.nanoId = :nanoId
            """)
    Optional<EvalRun> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);
}
