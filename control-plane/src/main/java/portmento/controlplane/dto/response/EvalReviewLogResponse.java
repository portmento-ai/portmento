package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@Builder
public class EvalReviewLogResponse {

    private Integer id;
    private String action;
    private String oldReviewStatus;
    private String newReviewStatus;
    private Integer oldScore;
    private Integer newScore;
    private String notes;
    private String reviewedByNanoId;
    private String reviewedByName;
    private OffsetDateTime createdAt;
}
