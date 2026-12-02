package portmento.controlplane.controllers;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.CreateScenarioRequest;
import portmento.controlplane.dto.request.UpdateScenarioRequest;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.dto.response.ScenarioDetailResponse;
import portmento.controlplane.dto.response.ScenarioResponse;
import portmento.controlplane.dto.response.ScenarioVersionResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.ScenarioService;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.V1_SCENARIOS)
public class ScenarioController {

    private static final Logger log = LoggerFactory.getLogger(ScenarioController.class);

    private final ScenarioService scenarioService;

    public ScenarioController(ScenarioService scenarioService) {
        this.scenarioService = scenarioService;
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> listScenarios(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String agentNanoId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) throws BadRequestException {
        PagedResponse<ScenarioResponse> response = scenarioService.listScenarios(tenantNanoId, status, agentNanoId, search, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(produces = "application/json")
    public ResponseEntity<RestResponse> createScenario(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @Valid @RequestBody CreateScenarioRequest request) throws BadRequestException {
        ScenarioDetailResponse response = scenarioService.createScenario(tenantNanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getScenario(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        ScenarioDetailResponse response = scenarioService.getScenario(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PutMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> updateScenario(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody UpdateScenarioRequest request) throws BadRequestException {
        ScenarioDetailResponse response = scenarioService.updateScenario(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/archive", produces = "application/json")
    public ResponseEntity<RestResponse> archiveScenario(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        scenarioService.archiveScenario(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success(), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/duplicate", produces = "application/json")
    public ResponseEntity<RestResponse> duplicateScenario(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        ScenarioDetailResponse response = scenarioService.duplicateScenario(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{nanoId}/versions", produces = "application/json")
    public ResponseEntity<RestResponse> listScenarioVersions(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        List<ScenarioVersionResponse> response = scenarioService.listScenarioVersions(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @GetMapping(value = "/{nanoId}/run-history", produces = "application/json")
    public ResponseEntity<RestResponse> getScenarioRunHistory(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) throws BadRequestException {
        PagedResponse<EvalScenarioResultResponse> response = scenarioService.getScenarioRunHistory(tenantNanoId, nanoId, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }
}
