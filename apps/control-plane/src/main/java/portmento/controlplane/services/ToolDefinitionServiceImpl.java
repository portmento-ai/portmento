package portmento.controlplane.services;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.domain.IntegrationConnection;
import portmento.controlplane.domain.Tenant;
import portmento.controlplane.domain.ToolBinding;
import portmento.controlplane.domain.ToolDefinition;
import portmento.controlplane.dto.request.CreateToolBindingRequest;
import portmento.controlplane.dto.request.CreateToolDefinitionRequest;
import portmento.controlplane.dto.request.UpdateToolBindingRequest;
import portmento.controlplane.dto.request.UpdateToolDefinitionRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ToolBindingResponse;
import portmento.controlplane.dto.response.ToolDefinitionResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.ToolDefinitionMapper;
import portmento.controlplane.repository.IntegrationConnectionRepository;
import portmento.controlplane.repository.TenantRepository;
import portmento.controlplane.repository.ToolBindingRepository;
import portmento.controlplane.repository.ToolDefinitionRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ToolDefinitionServiceImpl implements ToolDefinitionService {

    private final ToolDefinitionRepository toolDefinitionRepository;
    private final ToolBindingRepository toolBindingRepository;
    private final IntegrationConnectionRepository integrationConnectionRepository;
    private final TenantRepository tenantRepository;
    private final ToolDefinitionMapper toolDefinitionMapper;

    public ToolDefinitionServiceImpl(ToolDefinitionRepository toolDefinitionRepository,
                                     ToolBindingRepository toolBindingRepository,
                                     IntegrationConnectionRepository integrationConnectionRepository,
                                     TenantRepository tenantRepository,
                                     ToolDefinitionMapper toolDefinitionMapper) {
        this.toolDefinitionRepository = toolDefinitionRepository;
        this.toolBindingRepository = toolBindingRepository;
        this.integrationConnectionRepository = integrationConnectionRepository;
        this.tenantRepository = tenantRepository;
        this.toolDefinitionMapper = toolDefinitionMapper;
    }

    @Override
    public PagedResponse<ToolDefinitionResponse> listToolDefinitions(String tenantNanoId, String search, Boolean isActive, int page, int size) throws BadRequestException {
        Page<ToolDefinition> result = toolDefinitionRepository.findAllByFilters(tenantNanoId, search, isActive, PageRequest.of(page, size));

        List<ToolDefinitionResponse> items = result.getContent().stream()
                .map(td -> {
                    Optional<ToolBinding> binding = toolBindingRepository.findByToolDefinitionNanoId(td.getNanoId());
                    return toolDefinitionMapper.toResponse(td, binding.orElse(null));
                })
                .toList();

        return PagedResponse.<ToolDefinitionResponse>builder()
                .items(items)
                .totalItems(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .page(page)
                .size(size)
                .build();
    }

    @Override
    @Transactional
    public ToolDefinitionResponse createToolDefinition(String tenantNanoId, CreateToolDefinitionRequest request) throws BadRequestException {
        Tenant tenant = tenantRepository.findByNanoId(tenantNanoId)
                .orElseThrow(() -> new BadRequestException("Tenant not found"));

        ToolDefinition td = new ToolDefinition();
        td.setNanoId(UUID.randomUUID().toString());
        td.setTenant(tenant);
        td.setName(request.getName());
        td.setDisplayName(request.getDisplayName());
        td.setDescription(request.getDescription());
        td.setCategories(request.getCategories());
        td.setInputSchema(request.getInputSchema());
        td.setOutputSchema(request.getOutputSchema());
        td.setEffect(request.getEffect() != null ? request.getEffect() : "read");
        td.setConfirmationPolicy(request.getConfirmationPolicy() != null ? request.getConfirmationPolicy() : "high_risk");
        td.setGithubRef(request.getGithubRef());
        td.setRunningLabel(request.getRunningLabel());
        td.setUpstreamSchema(request.getUpstreamSchema());
        td.setMappingSchema(request.getMappingSchema());
        td.setIsActive(true);
        td.setIsDeleted(false);
        td.setVersion(1);
        td.setCreatedAt(OffsetDateTime.now());

        toolDefinitionRepository.save(td);

        return toolDefinitionMapper.toResponse(td, null);
    }

    @Override
    public ToolDefinitionResponse getToolDefinition(String tenantNanoId, String nanoId) throws BadRequestException {
        ToolDefinition td = toolDefinitionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Tool definition not found"));

        Optional<ToolBinding> binding = toolBindingRepository.findByToolDefinitionNanoId(nanoId);

        return toolDefinitionMapper.toResponse(td, binding.orElse(null));
    }

    @Override
    @Transactional
    public ToolDefinitionResponse updateToolDefinition(String tenantNanoId, String nanoId, UpdateToolDefinitionRequest request) throws BadRequestException {
        ToolDefinition td = toolDefinitionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Tool definition not found"));

        td.setDisplayName(request.getDisplayName());
        td.setDescription(request.getDescription());
        td.setCategories(request.getCategories());
        td.setInputSchema(request.getInputSchema());
        td.setOutputSchema(request.getOutputSchema());
        if (request.getEffect() != null) td.setEffect(request.getEffect());
        if (request.getConfirmationPolicy() != null) td.setConfirmationPolicy(request.getConfirmationPolicy());
        if (request.getGithubRef() != null) td.setGithubRef(request.getGithubRef());
        if (request.getRunningLabel() != null) td.setRunningLabel(request.getRunningLabel());
        if (request.getUpstreamSchema() != null) td.setUpstreamSchema(request.getUpstreamSchema());
        if (request.getMappingSchema() != null) td.setMappingSchema(request.getMappingSchema());
        if (request.getIsActive() != null) td.setIsActive(request.getIsActive());
        td.setVersion(td.getVersion() + 1);
        td.setUpdatedAt(OffsetDateTime.now());

        toolDefinitionRepository.save(td);

        Optional<ToolBinding> binding = toolBindingRepository.findByToolDefinitionNanoId(nanoId);

        return toolDefinitionMapper.toResponse(td, binding.orElse(null));
    }

    @Override
    @Transactional
    public ToolBindingResponse attachBinding(String tenantNanoId, String nanoId, CreateToolBindingRequest request) throws BadRequestException {
        ToolDefinition td = toolDefinitionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Tool definition not found"));

        Optional<ToolBinding> existing = toolBindingRepository.findByToolDefinitionNanoId(nanoId);
        if (existing.isPresent()) {
            throw new BadRequestException("Tool definition already has a binding");
        }

        IntegrationConnection connection = integrationConnectionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, request.getIntegrationConnectionNanoId())
                .orElseThrow(() -> new BadRequestException("Integration connection not found"));

        ToolBinding binding = new ToolBinding();
        binding.setNanoId(UUID.randomUUID().toString());
        binding.setTenant(td.getTenant());
        binding.setToolDefinition(td);
        binding.setIntegrationConnection(connection);
        binding.setHttpMethod(request.getHttpMethod());
        binding.setPathTemplate(request.getPathTemplate());
        binding.setMcpToolName(request.getMcpToolName());
        binding.setSqlQuery(request.getSqlQuery());
        binding.setTimeoutMs(request.getTimeoutMs());
        binding.setIsActive(true);
        binding.setVersion(1);
        binding.setCreatedAt(OffsetDateTime.now());

        toolBindingRepository.save(binding);

        return toolDefinitionMapper.toBindingResponse(binding);
    }

    @Override
    @Transactional
    public ToolBindingResponse updateBinding(String tenantNanoId, String nanoId, UpdateToolBindingRequest request) throws BadRequestException {
        toolDefinitionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Tool definition not found"));

        ToolBinding binding = toolBindingRepository.findByToolDefinitionNanoId(nanoId)
                .orElseThrow(() -> new BadRequestException("No binding found for this tool definition"));

        IntegrationConnection connection = integrationConnectionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, request.getIntegrationConnectionNanoId())
                .orElseThrow(() -> new BadRequestException("Integration connection not found"));

        binding.setIntegrationConnection(connection);
        binding.setHttpMethod(request.getHttpMethod());
        binding.setPathTemplate(request.getPathTemplate());
        binding.setMcpToolName(request.getMcpToolName());
        binding.setSqlQuery(request.getSqlQuery());
        if (request.getTimeoutMs() != null) binding.setTimeoutMs(request.getTimeoutMs());
        binding.setVersion(binding.getVersion() + 1);
        binding.setUpdatedAt(OffsetDateTime.now());

        toolBindingRepository.save(binding);

        return toolDefinitionMapper.toBindingResponse(binding);
    }

    @Override
    @Transactional
    public void detachBinding(String tenantNanoId, String nanoId) throws BadRequestException {
        toolDefinitionRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId)
                .orElseThrow(() -> new BadRequestException("Tool definition not found"));

        ToolBinding binding = toolBindingRepository.findByToolDefinitionNanoId(nanoId)
                .orElseThrow(() -> new BadRequestException("No binding found for this tool definition"));

        binding.setIsActive(false);
        binding.setUpdatedAt(OffsetDateTime.now());

        toolBindingRepository.save(binding);
    }
}
