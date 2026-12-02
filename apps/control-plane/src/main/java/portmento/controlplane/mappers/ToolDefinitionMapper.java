package portmento.controlplane.mappers;

import org.springframework.stereotype.Component;
import portmento.controlplane.domain.ToolBinding;
import portmento.controlplane.domain.ToolDefinition;
import portmento.controlplane.dto.response.ToolBindingResponse;
import portmento.controlplane.dto.response.ToolDefinitionResponse;

@Component
public class ToolDefinitionMapper {

    public ToolDefinitionResponse toResponse(ToolDefinition td, ToolBinding binding) {
        return ToolDefinitionResponse.builder()
                .nanoId(td.getNanoId())
                .name(td.getName())
                .displayName(td.getDisplayName())
                .description(td.getDescription())
                .categories(td.getCategories())
                .inputSchema(td.getInputSchema())
                .outputSchema(td.getOutputSchema())
                .effect(td.getEffect())
                .confirmationPolicy(td.getConfirmationPolicy())
                .isActive(td.getIsActive())
                .githubRef(td.getGithubRef())
                .version(td.getVersion())
                .runningLabel(td.getRunningLabel())
                .upstreamSchema(td.getUpstreamSchema())
                .mappingSchema(td.getMappingSchema())
                .createdByNanoId(td.getCreatedBy() != null ? td.getCreatedBy().getNanoId() : null)
                .createdByName(td.getCreatedBy() != null ? td.getCreatedBy().getFullName() : null)
                .createdAt(td.getCreatedAt())
                .updatedAt(td.getUpdatedAt())
                .binding(binding != null ? toBindingResponse(binding) : null)
                .build();
    }

    public ToolBindingResponse toBindingResponse(ToolBinding binding) {
        return ToolBindingResponse.builder()
                .nanoId(binding.getNanoId())
                .integrationConnectionNanoId(binding.getIntegrationConnection().getNanoId())
                .integrationConnectionName(binding.getIntegrationConnection().getName())
                .httpMethod(binding.getHttpMethod())
                .pathTemplate(binding.getPathTemplate())
                .mcpToolName(binding.getMcpToolName())
                .sqlQuery(binding.getSqlQuery())
                .timeoutMs(binding.getTimeoutMs())
                .isActive(binding.getIsActive())
                .version(binding.getVersion())
                .createdAt(binding.getCreatedAt())
                .updatedAt(binding.getUpdatedAt())
                .build();
    }
}
