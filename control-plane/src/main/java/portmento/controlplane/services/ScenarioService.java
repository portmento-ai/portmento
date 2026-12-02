package portmento.controlplane.services;

import portmento.controlplane.dto.request.CreateScenarioRequest;
import portmento.controlplane.dto.request.UpdateScenarioRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ScenarioDetailResponse;
import portmento.controlplane.dto.response.ScenarioResponse;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.ScenarioVersionResponse;
import portmento.controlplane.exceptions.BadRequestException;

import java.util.List;

public interface ScenarioService {

    PagedResponse<ScenarioResponse> listScenarios(String tenantNanoId, String status, String agentNanoId,
                                                  String search, int page, int size) throws BadRequestException;

    ScenarioDetailResponse createScenario(String tenantNanoId, CreateScenarioRequest request) throws BadRequestException;

    ScenarioDetailResponse getScenario(String tenantNanoId, String nanoId) throws BadRequestException;

    ScenarioDetailResponse updateScenario(String tenantNanoId, String nanoId, UpdateScenarioRequest request) throws BadRequestException;

    void archiveScenario(String tenantNanoId, String nanoId) throws BadRequestException;

    ScenarioDetailResponse duplicateScenario(String tenantNanoId, String nanoId) throws BadRequestException;

    List<ScenarioVersionResponse> listScenarioVersions(String tenantNanoId, String nanoId) throws BadRequestException;

    PagedResponse<EvalScenarioResultResponse> getScenarioRunHistory(String tenantNanoId, String nanoId, int page, int size) throws BadRequestException;
}
