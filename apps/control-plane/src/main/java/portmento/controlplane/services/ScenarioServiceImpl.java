package portmento.controlplane.services;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.domain.Agent;
import portmento.controlplane.domain.Scenario;
import portmento.controlplane.domain.ScenarioVersion;
import portmento.controlplane.domain.Tenant;
import portmento.controlplane.domain.User;
import portmento.controlplane.dto.request.CreateScenarioRequest;
import portmento.controlplane.dto.request.UpdateScenarioRequest;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ScenarioDetailResponse;
import portmento.controlplane.dto.response.ScenarioResponse;
import portmento.controlplane.dto.response.ScenarioVersionResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.EvalScenarioResultMapper;
import portmento.controlplane.mappers.ScenarioMapper;
import portmento.controlplane.repository.AgentRepository;
import portmento.controlplane.repository.EvalScenarioResultRepository;
import portmento.controlplane.repository.ScenarioRepository;
import portmento.controlplane.repository.ScenarioVersionRepository;
import portmento.controlplane.repository.TenantRepository;
import portmento.controlplane.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ScenarioServiceImpl implements ScenarioService {

    private final ScenarioRepository scenarioRepository;
    private final ScenarioVersionRepository scenarioVersionRepository;
    private final EvalScenarioResultRepository evalScenarioResultRepository;
    private final AgentRepository agentRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final ScenarioMapper scenarioMapper;
    private final EvalScenarioResultMapper evalScenarioResultMapper;

    public ScenarioServiceImpl(ScenarioRepository scenarioRepository,
                               ScenarioVersionRepository scenarioVersionRepository,
                               EvalScenarioResultRepository evalScenarioResultRepository,
                               AgentRepository agentRepository,
                               TenantRepository tenantRepository,
                               UserRepository userRepository,
                               ScenarioMapper scenarioMapper,
                               EvalScenarioResultMapper evalScenarioResultMapper) {
        this.scenarioRepository = scenarioRepository;
        this.scenarioVersionRepository = scenarioVersionRepository;
        this.evalScenarioResultRepository = evalScenarioResultRepository;
        this.agentRepository = agentRepository;
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.scenarioMapper = scenarioMapper;
        this.evalScenarioResultMapper = evalScenarioResultMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ScenarioResponse> listScenarios(String tenantNanoId, String status, String agentNanoId,
                                                         String search, int page, int size) throws BadRequestException {
        Page<Scenario> scenariosPage = scenarioRepository.findAllByFilters(
                tenantNanoId,
                blankToNull(status),
                blankToNull(agentNanoId),
                blankToNull(search),
                PageRequest.of(page, size)
        );

        List<ScenarioResponse> items = scenariosPage.getContent().stream()
                .map(scenarioMapper::toResponse)
                .toList();

        return PagedResponse.<ScenarioResponse>builder()
                .items(items)
                .totalItems(scenariosPage.getTotalElements())
                .totalPages(scenariosPage.getTotalPages())
                .page(page)
                .size(size)
                .build();
    }

    @Override
    @Transactional
    public ScenarioDetailResponse createScenario(String tenantNanoId, CreateScenarioRequest request) throws BadRequestException {
        Tenant tenant = getTenant(tenantNanoId);
        Agent agent = getAgent(tenantNanoId, request.getAgentNanoId());
        User createdBy = resolveUser(request.getCreatedByUserNanoId());

        OffsetDateTime now = OffsetDateTime.now();

        Scenario scenario = new Scenario();
        scenario.setNanoId(UUID.randomUUID().toString());
        scenario.setTenant(tenant);
        scenario.setAgent(agent);
        scenario.setName(request.getName());
        scenario.setDescription(request.getDescription());
        scenario.setPersona(request.getPersona());
        scenario.setCategory(request.getCategory());
        scenario.setTags(toArray(request.getTags()));
        scenario.setStatus("draft");
        scenario.setVersion(1);
        scenario.setIsActive(true);
        scenario.setCreatedBy(createdBy);
        scenario.setCreatedAt(now);
        scenarioRepository.save(scenario);

        ScenarioVersion version = buildScenarioVersion(scenario, request, createdBy, now);
        scenarioVersionRepository.save(version);

        return scenarioMapper.toDetailResponse(scenario, version);
    }

    @Override
    @Transactional(readOnly = true)
    public ScenarioDetailResponse getScenario(String tenantNanoId, String nanoId) throws BadRequestException {
        Scenario scenario = findScenario(tenantNanoId, nanoId);
        List<ScenarioVersion> versions = scenarioVersionRepository.findAllByScenarioNanoIdAndTenantNanoId(nanoId, tenantNanoId);
        if (versions.isEmpty()) {
            throw new BadRequestException("Scenario has no versions");
        }
        return scenarioMapper.toDetailResponse(scenario, versions.get(0));
    }

    @Override
    @Transactional
    public ScenarioDetailResponse updateScenario(String tenantNanoId, String nanoId, UpdateScenarioRequest request) throws BadRequestException {
        Scenario scenario = findScenario(tenantNanoId, nanoId);
        if ("archived".equals(scenario.getStatus())) {
            throw new BadRequestException("Cannot update an archived scenario");
        }

        User updatedBy = resolveUser(request.getUpdatedByUserNanoId());
        OffsetDateTime now = OffsetDateTime.now();
        int newVersion = scenario.getVersion() + 1;

        scenario.setName(request.getName());
        scenario.setDescription(request.getDescription());
        scenario.setPersona(request.getPersona());
        scenario.setCategory(request.getCategory());
        scenario.setTags(toArray(request.getTags()));
        scenario.setStatus("active");
        scenario.setVersion(newVersion);
        scenario.setUpdatedAt(now);
        scenarioRepository.save(scenario);

        ScenarioVersion version = buildScenarioVersionFromUpdate(scenario, request, updatedBy, newVersion, now);
        scenarioVersionRepository.save(version);

        return scenarioMapper.toDetailResponse(scenario, version);
    }

    @Override
    @Transactional
    public void archiveScenario(String tenantNanoId, String nanoId) throws BadRequestException {
        Scenario scenario = findScenario(tenantNanoId, nanoId);
        scenario.setStatus("archived");
        scenario.setUpdatedAt(OffsetDateTime.now());
        scenarioRepository.save(scenario);
    }

    @Override
    @Transactional
    public ScenarioDetailResponse duplicateScenario(String tenantNanoId, String nanoId) throws BadRequestException {
        Scenario original = findScenario(tenantNanoId, nanoId);
        List<ScenarioVersion> versions = scenarioVersionRepository.findAllByScenarioNanoIdAndTenantNanoId(nanoId, tenantNanoId);
        if (versions.isEmpty()) {
            throw new BadRequestException("Scenario has no versions to duplicate");
        }
        ScenarioVersion latestVersion = versions.get(0);

        OffsetDateTime now = OffsetDateTime.now();

        Scenario duplicate = new Scenario();
        duplicate.setNanoId(UUID.randomUUID().toString());
        duplicate.setTenant(original.getTenant());
        duplicate.setAgent(original.getAgent());
        duplicate.setName(original.getName() + " (copy)");
        duplicate.setDescription(original.getDescription());
        duplicate.setPersona(original.getPersona());
        duplicate.setCategory(original.getCategory());
        duplicate.setTags(original.getTags());
        duplicate.setStatus("draft");
        duplicate.setVersion(1);
        duplicate.setIsActive(true);
        duplicate.setCreatedBy(original.getCreatedBy());
        duplicate.setCreatedAt(now);
        scenarioRepository.save(duplicate);

        ScenarioVersion duplicateVersion = new ScenarioVersion();
        duplicateVersion.setNanoId(UUID.randomUUID().toString());
        duplicateVersion.setTenant(original.getTenant());
        duplicateVersion.setScenario(duplicate);
        duplicateVersion.setVersion(1);
        duplicateVersion.setName(duplicate.getName());
        duplicateVersion.setDescription(latestVersion.getDescription());
        duplicateVersion.setPersona(latestVersion.getPersona());
        duplicateVersion.setCategory(latestVersion.getCategory());
        duplicateVersion.setTags(latestVersion.getTags());
        duplicateVersion.setInputType(latestVersion.getInputType());
        duplicateVersion.setConversationTurns(latestVersion.getConversationTurns());
        duplicateVersion.setPreconditions(latestVersion.getPreconditions());
        duplicateVersion.setExpectedOutcome(latestVersion.getExpectedOutcome());
        duplicateVersion.setExpectedTools(latestVersion.getExpectedTools());
        duplicateVersion.setForbiddenTools(latestVersion.getForbiddenTools());
        duplicateVersion.setSideEffectPolicy(latestVersion.getSideEffectPolicy());
        duplicateVersion.setNotes(latestVersion.getNotes());
        duplicateVersion.setCreatedBy(original.getCreatedBy());
        duplicateVersion.setCreatedAt(now);
        scenarioVersionRepository.save(duplicateVersion);

        return scenarioMapper.toDetailResponse(duplicate, duplicateVersion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScenarioVersionResponse> listScenarioVersions(String tenantNanoId, String nanoId) throws BadRequestException {
        findScenario(tenantNanoId, nanoId);
        List<ScenarioVersion> versions = scenarioVersionRepository.findAllByScenarioNanoIdAndTenantNanoId(nanoId, tenantNanoId);
        return versions.stream().map(scenarioMapper::toVersionResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EvalScenarioResultResponse> getScenarioRunHistory(String tenantNanoId, String nanoId,
                                                                           int page, int size) throws BadRequestException {
        findScenario(tenantNanoId, nanoId);
        Page<portmento.controlplane.domain.EvalScenarioResult> resultsPage =
                evalScenarioResultRepository.findAllByScenarioNanoId(tenantNanoId, nanoId, PageRequest.of(page, size));

        List<EvalScenarioResultResponse> items = resultsPage.getContent().stream()
                .map(evalScenarioResultMapper::toResponse)
                .toList();

        return PagedResponse.<EvalScenarioResultResponse>builder()
                .items(items)
                .totalItems(resultsPage.getTotalElements())
                .totalPages(resultsPage.getTotalPages())
                .page(page)
                .size(size)
                .build();
    }

    private Scenario findScenario(String tenantNanoId, String nanoId) throws BadRequestException {
        Optional<Scenario> scenarioOptional = scenarioRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId);
        if (scenarioOptional.isEmpty()) {
            throw new BadRequestException("Scenario not found");
        }
        return scenarioOptional.get();
    }

    private Tenant getTenant(String tenantNanoId) throws BadRequestException {
        Optional<Tenant> tenantOptional = tenantRepository.findByNanoId(tenantNanoId);
        if (tenantOptional.isEmpty()) {
            throw new BadRequestException("Tenant not found");
        }
        return tenantOptional.get();
    }

    private Agent getAgent(String tenantNanoId, String agentNanoId) throws BadRequestException {
        Optional<Agent> agentOptional = agentRepository.findByTenant_NanoIdAndNanoIdAndIsActiveTrue(tenantNanoId, agentNanoId);
        if (agentOptional.isEmpty()) {
            throw new BadRequestException("Active agent not found for tenant");
        }
        return agentOptional.get();
    }

    private User resolveUser(String userNanoId) {
        if (userNanoId == null || userNanoId.isBlank()) {
            return null;
        }
        return userRepository.findByNanoId(userNanoId).orElse(null);
    }

    private ScenarioVersion buildScenarioVersion(Scenario scenario, CreateScenarioRequest request,
                                                 User createdBy, OffsetDateTime now) {
        ScenarioVersion version = new ScenarioVersion();
        version.setNanoId(UUID.randomUUID().toString());
        version.setTenant(scenario.getTenant());
        version.setScenario(scenario);
        version.setVersion(1);
        version.setName(request.getName());
        version.setDescription(request.getDescription());
        version.setPersona(request.getPersona());
        version.setCategory(request.getCategory());
        version.setTags(toArray(request.getTags()));
        version.setInputType(request.getInputType());
        version.setConversationTurns(request.getConversationTurns());
        version.setPreconditions(request.getPreconditions());
        version.setExpectedOutcome(request.getExpectedOutcome());
        version.setExpectedTools(toArray(request.getExpectedTools()));
        version.setForbiddenTools(toArray(request.getForbiddenTools()));
        version.setSideEffectPolicy(request.getSideEffectPolicy());
        version.setNotes(request.getNotes());
        version.setCreatedBy(createdBy);
        version.setCreatedAt(now);
        return version;
    }

    private ScenarioVersion buildScenarioVersionFromUpdate(Scenario scenario, UpdateScenarioRequest request,
                                                           User createdBy, int versionNumber, OffsetDateTime now) {
        ScenarioVersion version = new ScenarioVersion();
        version.setNanoId(UUID.randomUUID().toString());
        version.setTenant(scenario.getTenant());
        version.setScenario(scenario);
        version.setVersion(versionNumber);
        version.setName(request.getName());
        version.setDescription(request.getDescription());
        version.setPersona(request.getPersona());
        version.setCategory(request.getCategory());
        version.setTags(toArray(request.getTags()));
        version.setInputType(request.getInputType());
        version.setConversationTurns(request.getConversationTurns());
        version.setPreconditions(request.getPreconditions());
        version.setExpectedOutcome(request.getExpectedOutcome());
        version.setExpectedTools(toArray(request.getExpectedTools()));
        version.setForbiddenTools(toArray(request.getForbiddenTools()));
        version.setSideEffectPolicy(request.getSideEffectPolicy());
        version.setNotes(request.getNotes());
        version.setCreatedBy(createdBy);
        version.setCreatedAt(now);
        return version;
    }

    private String[] toArray(List<String> list) {
        if (list == null) {
            return new String[0];
        }
        return list.toArray(new String[0]);
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value;
    }
}
