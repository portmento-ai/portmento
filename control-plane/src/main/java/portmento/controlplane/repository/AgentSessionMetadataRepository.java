package portmento.controlplane.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.AgentSessionMetadata;

import java.util.List;
import java.util.Optional;

public interface AgentSessionMetadataRepository extends JpaRepository<AgentSessionMetadata, String> {

    @Query("""
            select asm
            from AgentSessionMetadata asm
            join fetch asm.agent a
            join fetch a.tenant t
            join fetch asm.endUser eu
            where asm.sessionId = :sessionId
            and t.nanoId = :tenantNanoId
            """)
    Optional<AgentSessionMetadata> findByTenantNanoIdAndSessionId(String tenantNanoId, String sessionId);

    @Query("""
            select asm
            from AgentSessionMetadata asm
            join fetch asm.agent a
            join fetch a.tenant t
            join fetch asm.endUser eu
            where t.nanoId = :tenantNanoId
            and eu.nanoId = :endUserNanoId
            order by asm.createdAt desc
            """)
    List<AgentSessionMetadata> findAllByTenantNanoIdAndEndUserNanoId(String tenantNanoId,
                                                                     String endUserNanoId,
                                                                     Pageable pageable);
}
