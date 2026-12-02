package portmento.controlplane.services;

import portmento.controlplane.dto.request.AddScenarioSetMemberRequest;
import portmento.controlplane.dto.request.CreateScenarioSetRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ScenarioSetResponse;
import portmento.controlplane.exceptions.BadRequestException;

public interface ScenarioSetService {

    PagedResponse<ScenarioSetResponse> listScenarioSets(String tenantNanoId, int page, int size);

    ScenarioSetResponse createScenarioSet(String tenantNanoId, CreateScenarioSetRequest request) throws BadRequestException;

    ScenarioSetResponse getScenarioSet(String tenantNanoId, String nanoId) throws BadRequestException;

    ScenarioSetResponse addMember(String tenantNanoId, String nanoId, AddScenarioSetMemberRequest request) throws BadRequestException;

    ScenarioSetResponse removeMember(String tenantNanoId, String nanoId, String scenarioVersionNanoId) throws BadRequestException;
}
