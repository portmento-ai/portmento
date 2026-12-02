package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import portmento.controlplane.domain.Tenant;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Integer> {

    Optional<Tenant> findByNanoId(String nanoId);
}
