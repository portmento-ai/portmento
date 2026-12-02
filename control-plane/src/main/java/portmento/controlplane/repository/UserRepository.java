package portmento.controlplane.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import portmento.controlplane.domain.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByNanoId(String nanoId);
}
