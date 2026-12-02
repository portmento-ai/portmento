package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import portmento.controlplane.domain.EndUser;

import java.util.Optional;

public interface EndUserRepository extends JpaRepository<EndUser, Integer> {

    Optional<EndUser> findByTenant_NanoIdAndNanoIdAndIsActiveTrue(String tenantNanoId, String nanoId);
}
