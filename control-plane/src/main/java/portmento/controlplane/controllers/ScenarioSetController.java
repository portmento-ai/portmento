package portmento.controlplane.controllers;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.AddScenarioSetMemberRequest;
import portmento.controlplane.dto.request.CreateScenarioSetRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.dto.response.ScenarioSetResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.ScenarioSetService;

@RestController
@RequestMapping(ApiPaths.V1_SCENARIO_SETS)
public class ScenarioSetController {

    private static final Logger log = LoggerFactory.getLogger(ScenarioSetController.class);

    private final ScenarioSetService scenarioSetService;

    public ScenarioSetController(ScenarioSetService scenarioSetService) {
        this.scenarioSetService = scenarioSetService;
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> listScenarioSets(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<ScenarioSetResponse> response = scenarioSetService.listScenarioSets(tenantNanoId, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(produces = "application/json")
    public ResponseEntity<RestResponse> createScenarioSet(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @Valid @RequestBody CreateScenarioSetRequest request) throws BadRequestException {
        ScenarioSetResponse response = scenarioSetService.createScenarioSet(tenantNanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getScenarioSet(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        ScenarioSetResponse response = scenarioSetService.getScenarioSet(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/members", produces = "application/json")
    public ResponseEntity<RestResponse> addMember(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody AddScenarioSetMemberRequest request) throws BadRequestException {
        ScenarioSetResponse response = scenarioSetService.addMember(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @DeleteMapping(value = "/{nanoId}/members/{scenarioVersionNanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> removeMember(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @PathVariable String scenarioVersionNanoId) throws BadRequestException {
        ScenarioSetResponse response = scenarioSetService.removeMember(tenantNanoId, nanoId, scenarioVersionNanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }
}
