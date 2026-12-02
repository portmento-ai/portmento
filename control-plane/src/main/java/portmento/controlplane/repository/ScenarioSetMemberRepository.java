package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.ScenarioSetMember;

import java.util.List;
import java.util.Optional;

public interface ScenarioSetMemberRepository extends JpaRepository<ScenarioSetMember, Integer> {

    @Query("""
            select m
            from ScenarioSetMember m
            join fetch m.scenarioSet ss
            join fetch m.scenarioVersion sv
            join fetch sv.scenario s
            where ss.nanoId = :scenarioSetNanoId
            order by m.sortOrder asc
            """)
    List<ScenarioSetMember> findAllByScenarioSetNanoId(String scenarioSetNanoId);

    @Query("""
            select m
            from ScenarioSetMember m
            join fetch m.scenarioSet ss
            join fetch m.scenarioVersion sv
            where ss.nanoId = :scenarioSetNanoId
            and sv.nanoId = :scenarioVersionNanoId
            """)
    Optional<ScenarioSetMember> findByScenarioSetNanoIdAndScenarioVersionNanoId(String scenarioSetNanoId, String scenarioVersionNanoId);

    @Query("""
            select coalesce(max(m.sortOrder), -1)
            from ScenarioSetMember m
            join m.scenarioSet ss
            where ss.nanoId = :scenarioSetNanoId
            """)
    Integer findMaxSortOrderByScenarioSetNanoId(String scenarioSetNanoId);
}
