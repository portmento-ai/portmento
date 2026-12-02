package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import portmento.controlplane.domain.Agent;

import java.util.Optional;

public interface AgentRepository extends JpaRepository<Agent, Integer> {

    Optional<Agent> findByTenant_NanoIdAndNanoIdAndIsActiveTrue(String tenantNanoId, String nanoId);
}
