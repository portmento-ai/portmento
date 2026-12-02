package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import portmento.controlplane.domain.ToolBinding;

import java.util.Optional;

public interface ToolBindingRepository extends JpaRepository<ToolBinding, Integer> {

    @Query("""
            select tb
            from ToolBinding tb
            join fetch tb.toolDefinition td
            join fetch tb.integrationConnection ic
            left join fetch tb.createdBy u
            where td.nanoId = :toolDefinitionNanoId
            and td.isDeleted = false
            and tb.isActive = true
            """)
    Optional<ToolBinding> findByToolDefinitionNanoId(String toolDefinitionNanoId);
}
