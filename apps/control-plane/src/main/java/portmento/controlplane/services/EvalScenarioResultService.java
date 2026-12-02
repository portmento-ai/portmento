package portmento.controlplane.services;

import portmento.controlplane.dto.request.SubmitReviewRequest;
import portmento.controlplane.dto.response.EvalReviewLogResponse;
import portmento.controlplane.dto.response.EvalScenarioResultDetailResponse;
import portmento.controlplane.exceptions.BadRequestException;

import java.util.List;

public interface EvalScenarioResultService {

    EvalScenarioResultDetailResponse getScenarioResult(String tenantNanoId, String nanoId) throws BadRequestException;

    EvalScenarioResultDetailResponse submitReview(String tenantNanoId, String nanoId, SubmitReviewRequest request) throws BadRequestException;

    List<EvalReviewLogResponse> getReviewLog(String tenantNanoId, String nanoId) throws BadRequestException;
}
