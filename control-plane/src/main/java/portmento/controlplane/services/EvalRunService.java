package portmento.controlplane.services;

import portmento.controlplane.dto.request.CreateEvalRunRequest;
import portmento.controlplane.dto.response.EvalRunResponse;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.exceptions.BadRequestException;

import java.time.OffsetDateTime;

public interface EvalRunService {

    PagedResponse<EvalRunResponse> listEvalRuns(String tenantNanoId, String agentNanoId, String environment,
                                                String triggerSource, String status,
                                                OffsetDateTime dateFrom, OffsetDateTime dateTo,
                                                int page, int size);

    EvalRunResponse createEvalRun(String tenantNanoId, CreateEvalRunRequest request) throws BadRequestException;

    EvalRunResponse getEvalRun(String tenantNanoId, String nanoId) throws BadRequestException;

    PagedResponse<EvalScenarioResultResponse> listScenarioResults(String tenantNanoId, String nanoId,
                                                                  String verdict, String reviewStatus,
                                                                  int page, int size) throws BadRequestException;

    EvalRunResponse cancelEvalRun(String tenantNanoId, String nanoId) throws BadRequestException;
}
