package portmento.controlplane.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.ToolDefinition;

import java.util.Optional;

public interface ToolDefinitionRepository extends JpaRepository<ToolDefinition, Integer> {

    @Query("""
            select td
            from ToolDefinition td
            join fetch td.tenant t
            left join fetch td.createdBy u
            where t.nanoId = :tenantNanoId
            and td.isDeleted = false
            and (cast(:search as String) is null or lower(td.name) like lower(concat('%', cast(:search as String), '%'))
                 or lower(td.displayName) like lower(concat('%', cast(:search as String), '%')))
            and (cast(:isActive as Boolean) is null or td.isActive = :isActive)
            order by td.updatedAt desc nulls last, td.createdAt desc
            """)
    Page<ToolDefinition> findAllByFilters(String tenantNanoId, String search, Boolean isActive, Pageable pageable);

    @Query("""
            select td
            from ToolDefinition td
            join fetch td.tenant t
            left join fetch td.createdBy u
            where t.nanoId = :tenantNanoId
            and td.nanoId = :nanoId
            and td.isDeleted = false
            """)
    Optional<ToolDefinition> findByTenantNanoIdAndNanoId(String tenantNanoId, String nanoId);
}
