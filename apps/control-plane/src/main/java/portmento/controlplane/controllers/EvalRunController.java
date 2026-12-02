package portmento.controlplane.controllers;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.CreateEvalRunRequest;
import portmento.controlplane.dto.response.EvalRunResponse;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.EvalRunService;

import java.time.OffsetDateTime;

@RestController
@RequestMapping(ApiPaths.V1_EVAL_RUNS)
public class EvalRunController {

    private static final Logger log = LoggerFactory.getLogger(EvalRunController.class);

    private final EvalRunService evalRunService;

    public EvalRunController(EvalRunService evalRunService) {
        this.evalRunService = evalRunService;
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> listEvalRuns(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @RequestParam(required = false) String agentNanoId,
            @RequestParam(required = false) String environment,
            @RequestParam(required = false) String triggerSource,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime dateTo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<EvalRunResponse> response = evalRunService.listEvalRuns(
                tenantNanoId, agentNanoId, environment, triggerSource, status, dateFrom, dateTo, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(produces = "application/json")
    public ResponseEntity<RestResponse> createEvalRun(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @Valid @RequestBody CreateEvalRunRequest request) throws BadRequestException {
        EvalRunResponse response = evalRunService.createEvalRun(tenantNanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getEvalRun(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        EvalRunResponse response = evalRunService.getEvalRun(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @GetMapping(value = "/{nanoId}/scenario-results", produces = "application/json")
    public ResponseEntity<RestResponse> listScenarioResults(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @RequestParam(required = false) String verdict,
            @RequestParam(required = false) String reviewStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) throws BadRequestException {
        PagedResponse<EvalScenarioResultResponse> response = evalRunService.listScenarioResults(
                tenantNanoId, nanoId, verdict, reviewStatus, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/cancel", produces = "application/json")
    public ResponseEntity<RestResponse> cancelEvalRun(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        EvalRunResponse response = evalRunService.cancelEvalRun(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }
}
