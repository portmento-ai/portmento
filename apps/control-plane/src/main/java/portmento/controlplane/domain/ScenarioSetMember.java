package portmento.controlplane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "scenario_set_members")
public class ScenarioSetMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_set_id", nullable = false)
    private ScenarioSet scenarioSet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_version_id", nullable = false)
    private ScenarioVersion scenarioVersion;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;
}
