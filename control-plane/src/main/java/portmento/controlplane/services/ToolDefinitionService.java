package portmento.controlplane.services;

import portmento.controlplane.dto.request.CreateToolBindingRequest;
import portmento.controlplane.dto.request.CreateToolDefinitionRequest;
import portmento.controlplane.dto.request.UpdateToolBindingRequest;
import portmento.controlplane.dto.request.UpdateToolDefinitionRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ToolBindingResponse;
import portmento.controlplane.dto.response.ToolDefinitionResponse;
import portmento.controlplane.exceptions.BadRequestException;

public interface ToolDefinitionService {

    PagedResponse<ToolDefinitionResponse> listToolDefinitions(String tenantNanoId, String search, Boolean isActive, int page, int size) throws BadRequestException;

    ToolDefinitionResponse createToolDefinition(String tenantNanoId, CreateToolDefinitionRequest request) throws BadRequestException;

    ToolDefinitionResponse getToolDefinition(String tenantNanoId, String nanoId) throws BadRequestException;

    ToolDefinitionResponse updateToolDefinition(String tenantNanoId, String nanoId, UpdateToolDefinitionRequest request) throws BadRequestException;

    ToolBindingResponse attachBinding(String tenantNanoId, String nanoId, CreateToolBindingRequest request) throws BadRequestException;

    ToolBindingResponse updateBinding(String tenantNanoId, String nanoId, UpdateToolBindingRequest request) throws BadRequestException;

    void detachBinding(String tenantNanoId, String nanoId) throws BadRequestException;
}
