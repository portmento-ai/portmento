package portmento.controlplane.controllers;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.domain.IntegrationConnection;
import portmento.controlplane.dto.response.IntegrationConnectionResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.repository.IntegrationConnectionRepository;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.V1_INTEGRATION_CONNECTIONS)
public class IntegrationConnectionController {

    private static final Logger log = LoggerFactory.getLogger(IntegrationConnectionController.class);

    private final IntegrationConnectionRepository integrationConnectionRepository;

    public IntegrationConnectionController(IntegrationConnectionRepository integrationConnectionRepository) {
        this.integrationConnectionRepository = integrationConnectionRepository;
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> listIntegrationConnections(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId) {
        List<IntegrationConnectionResponse> response = integrationConnectionRepository
                .findAllByTenantNanoId(tenantNanoId)
                .stream()
                .map(this::toResponse)
                .toList();
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @GetMapping(value = "/{nanoId}", produces = "application/json")
    public ResponseEntity<RestResponse> getIntegrationConnection(
            @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId,
            @PathVariable String nanoId) throws BadRequestException {
        IntegrationConnection ic = integrationConnectionRepository
                .findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Integration connection not found"));
        return new ResponseEntity<>(RestResponse.success().setPayload(toResponse(ic)), HttpStatus.OK);
    }

    private IntegrationConnectionResponse toResponse(IntegrationConnection ic) {
        return IntegrationConnectionResponse.builder()
                .nanoId(ic.getNanoId())
                .name(ic.getName())
                .connectionType(ic.getConnectionType())
                .baseUrl(ic.getBaseUrl())
                .authMode(ic.getAuthMode())
                .isActive(ic.getIsActive())
                .createdAt(ic.getCreatedAt())
                .updatedAt(ic.getUpdatedAt())
                .build();
    }
}
