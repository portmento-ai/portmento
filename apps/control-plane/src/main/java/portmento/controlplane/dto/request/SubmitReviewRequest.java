package portmento.controlplane.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SubmitReviewRequest {

    @NotBlank(message = "action is required")
    private String action;

    @Min(value = 1, message = "score must be between 1 and 5")
    @Max(value = 5, message = "score must be between 1 and 5")
    private Integer score;

    private String notes;

    @NotBlank(message = "reviewerUserNanoId is required")
    private String reviewerUserNanoId;
}
