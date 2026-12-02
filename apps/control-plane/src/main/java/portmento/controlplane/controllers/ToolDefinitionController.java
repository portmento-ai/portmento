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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.CreateToolBindingRequest;
import portmento.controlplane.dto.request.CreateToolDefinitionRequest;
import portmento.controlplane.dto.request.UpdateToolBindingRequest;
import portmento.controlplane.dto.request.UpdateToolDefinitionRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.dto.response.ToolBindingResponse;
import portmento.controlplane.dto.response.ToolDefinitionResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.ToolDefinitionService;

@RestController
@RequestMapping(ApiPaths.V1_TOOL_DEFINITIONS)
public class ToolDefinitionController {

    private static final Logger log = LoggerFactory.getLogger(ToolDefinitionController.class);

    private final ToolDefinitionService toolDefinitionService;

    public ToolDefinitionController(ToolDefinitionService toolDefinitionService) {
        this.toolDefinitionService = toolDefinitionService;
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> listToolDefinitions(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) throws BadRequestException {
        PagedResponse<ToolDefinitionResponse> response = toolDefinitionService.listToolDefinitions(tenantNanoId, search, isActive, page, size);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(produces = "application/json")
    public ResponseEntity<RestResponse> createToolDefinition(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @Valid @RequestBody CreateToolDefinitionRequest request) throws BadRequestException {
        ToolDefinitionResponse response = toolDefinitionService.createToolDefinition(tenantNanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getToolDefinition(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        ToolDefinitionResponse response = toolDefinitionService.getToolDefinition(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PutMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> updateToolDefinition(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody UpdateToolDefinitionRequest request) throws BadRequestException {
        ToolDefinitionResponse response = toolDefinitionService.updateToolDefinition(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @PostMapping(value = "/{nanoId}/binding", produces = "application/json")
    public ResponseEntity<RestResponse> attachBinding(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody CreateToolBindingRequest request) throws BadRequestException {
        ToolBindingResponse response = toolDefinitionService.attachBinding(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @PutMapping(value = "/{nanoId}/binding", produces = "application/json")
    public ResponseEntity<RestResponse> updateBinding(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId,
            @Valid @RequestBody UpdateToolBindingRequest request) throws BadRequestException {
        ToolBindingResponse response = toolDefinitionService.updateBinding(tenantNanoId, nanoId, request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @DeleteMapping(value = "/{nanoId}/binding", produces = "application/json")
    public ResponseEntity<RestResponse> detachBinding(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        toolDefinitionService.detachBinding(tenantNanoId, nanoId);
        return new ResponseEntity<>(RestResponse.success(), HttpStatus.OK);
    }
}
