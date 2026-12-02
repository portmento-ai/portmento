package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import portmento.controlplane.domain.AgentSession;

import java.util.List;

public interface AgentSessionRepository extends JpaRepository<AgentSession, String> {

    List<AgentSession> findAllBySessionIdIn(List<String> sessionIds);
}
