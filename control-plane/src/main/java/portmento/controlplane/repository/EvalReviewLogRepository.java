package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.EvalReviewLog;

import java.util.List;

public interface EvalReviewLogRepository extends JpaRepository<EvalReviewLog, Integer> {

    @Query("""
            select l
            from EvalReviewLog l
            join fetch l.evalScenarioResult r
            join fetch l.reviewedBy u
            where r.nanoId = :scenarioResultNanoId
            and l.tenant.nanoId = :tenantNanoId
            order by l.createdAt desc
            """)
    List<EvalReviewLog> findAllByScenarioResultNanoId(String tenantNanoId, String scenarioResultNanoId);
}
