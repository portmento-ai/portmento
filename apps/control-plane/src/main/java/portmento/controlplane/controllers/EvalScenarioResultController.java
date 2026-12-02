package portmento.controlplane.controllers;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.SubmitReviewRequest;
import portmento.controlplane.dto.response.EvalReviewLogResponse;
import portmento.controlplane.dto.response.EvalScenarioResultDetailResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.EvalScenarioResultService;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.V1_EVAL_SCENARIO_RESULTS)
public class EvalScenarioResultController {

    private static final Logger log = LoggerFactory.getLogger(EvalScenarioResultController.class);

    private final EvalScenarioResultService evalScenarioResultService;

    public EvalScenarioResultController(EvalScenarioResultService evalScenarioResultService) {
        this.evalScenarioResultService = evalScenarioResultService;
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getScenarioResult(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        EvalScenarioResultDetailResponse response = evalScenarioResultService.getScenarioResult(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/review", produces = "application/json")
    public ResponseEntity<RestResponse> submitReview(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody SubmitReviewRequest request) throws BadRequestException {
        EvalScenarioResultDetailResponse response = evalScenarioResultService.submitReview(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @GetMapping(value = "/{nanoId}/review-log", produces = "application/json")
    public ResponseEntity<RestResponse> getReviewLog(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        List<EvalReviewLogResponse> response = evalScenarioResultService.getReviewLog(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }
}
