package portmento.controlplane.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.EvalScenarioResult;

import java.util.Optional;

public interface EvalScenarioResultRepository extends JpaRepository<EvalScenarioResult, Integer> {

    @Query("""
            select r
            from EvalScenarioResult r
            join fetch r.evalRun er
            join fetch r.scenarioVersion sv
            join fetch sv.scenario s
            left join fetch r.reviewedBy u
            where er.nanoId = :evalRunNanoId
            and r.tenant.nanoId = :tenantNanoId
            and (:verdict is null or r.verdict = :verdict)
            and (:reviewStatus is null or r.reviewStatus = :reviewStatus)
            order by r.createdAt asc
            """)
    Page<EvalScenarioResult> findAllByEvalRunNanoId(String tenantNanoId, String evalRunNanoId,
                                                    String verdict, String reviewStatus,
                                                    Pageable pageable);

    @Query("""
            select r
            from EvalScenarioResult r
            join fetch r.evalRun er
            join fetch er.tenant t
            join fetch r.scenarioVersion sv
            join fetch sv.scenario s
            left join fetch r.reviewedBy u
            where t.nanoId = :tenantNanoId
            and r.nanoId = :nanoId
            """)
    Optional<EvalScenarioResult> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);

    @Query("""
            select r
            from EvalScenarioResult r
            join fetch r.evalRun er
            join fetch r.scenarioVersion sv
            join fetch sv.scenario s
            left join fetch r.reviewedBy u
            where s.nanoId = :scenarioNanoId
            and r.tenant.nanoId = :tenantNanoId
            order by r.createdAt desc
            """)
    Page<EvalScenarioResult> findAllByScenarioNanoId(String tenantNanoId, String scenarioNanoId, Pageable pageable);
}
