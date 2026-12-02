package portmento.controlplane.services;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.domain.Agent;
import portmento.controlplane.domain.EvalRun;
import portmento.controlplane.domain.EvalScenarioResult;
import portmento.controlplane.domain.ScenarioSet;
import portmento.controlplane.domain.Tenant;
import portmento.controlplane.domain.User;
import portmento.controlplane.dto.request.CreateEvalRunRequest;
import portmento.controlplane.dto.response.EvalRunResponse;
import portmento.controlplane.dto.response.EvalScenarioResultResponse;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.EvalRunMapper;
import portmento.controlplane.mappers.EvalScenarioResultMapper;
import portmento.controlplane.repository.AgentRepository;
import portmento.controlplane.repository.EvalRunRepository;
import portmento.controlplane.repository.EvalScenarioResultRepository;
import portmento.controlplane.repository.ScenarioSetRepository;
import portmento.controlplane.repository.TenantRepository;
import portmento.controlplane.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class EvalRunServiceImpl implements EvalRunService {

    private final EvalRunRepository evalRunRepository;
    private final EvalScenarioResultRepository evalScenarioResultRepository;
    private final AgentRepository agentRepository;
    private final ScenarioSetRepository scenarioSetRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final EvalRunMapper evalRunMapper;
    private final EvalScenarioResultMapper evalScenarioResultMapper;

    public EvalRunServiceImpl(EvalRunRepository evalRunRepository,
                              EvalScenarioResultRepository evalScenarioResultRepository,
                              AgentRepository agentRepository,
                              ScenarioSetRepository scenarioSetRepository,
                              TenantRepository tenantRepository,
                              UserRepository userRepository,
                              EvalRunMapper evalRunMapper,
                              EvalScenarioResultMapper evalScenarioResultMapper) {
        this.evalRunRepository = evalRunRepository;
        this.evalScenarioResultRepository = evalScenarioResultRepository;
        this.agentRepository = agentRepository;
        this.scenarioSetRepository = scenarioSetRepository;
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.evalRunMapper = evalRunMapper;
        this.evalScenarioResultMapper = evalScenarioResultMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EvalRunResponse> listEvalRuns(String tenantNanoId, String agentNanoId, String environment,
                                                       String triggerSource, String status,
                                                       OffsetDateTime dateFrom, OffsetDateTime dateTo,
                                                       int page, int size) {
        Page<EvalRun> runsPage = evalRunRepository.findAllByFilters(
                tenantNanoId,
                blankToNull(agentNanoId),
                blankToNull(environment),
                blankToNull(triggerSource),
                blankToNull(status),
                dateFrom,
                dateTo,
                PageRequest.of(page, size)
        );

        List<EvalRunResponse> items = runsPage.getContent().stream()
                .map(evalRunMapper::toResponse)
                .toList();

        return PagedResponse.<EvalRunResponse>builder()
                .items(items)
                .totalItems(runsPage.getTotalElements())
                .totalPages(runsPage.getTotalPages())
                .page(page)
                .size(size)
                .build();
    }

    @Override
    @Transactional
    public EvalRunResponse createEvalRun(String tenantNanoId, CreateEvalRunRequest request) throws BadRequestException {
        Tenant tenant = getTenant(tenantNanoId);
        Agent agent = getAgent(tenantNanoId, request.getAgentNanoId());
        ScenarioSet scenarioSet = resolveScenarioSet(tenantNanoId, request.getScenarioSetNanoId());
        EvalRun compareRun = resolveCompareRun(tenantNanoId, request.getCompareRunNanoId());
        User createdBy = resolveUser(request.getCreatedByUserNanoId());

        EvalRun evalRun = new EvalRun();
        evalRun.setNanoId(UUID.randomUUID().toString());
        evalRun.setTenant(tenant);
        evalRun.setName(request.getName());
        evalRun.setAgent(agent);
        evalRun.setScenarioSet(scenarioSet);
        evalRun.setScenarioSetVersion(scenarioSet != null ? scenarioSet.getVersion() : null);
        evalRun.setEnvironment(request.getEnvironment());
        evalRun.setTriggerSource(request.getTriggerSource());
        evalRun.setStatus("pending");
        evalRun.setTotalScenarios(0);
        evalRun.setPassed(0);
        evalRun.setFailed(0);
        evalRun.setNeedsReview(0);
        evalRun.setHumanReviewedCount(0);
        evalRun.setTotalToolErrors(0);
        evalRun.setCompareRun(compareRun);
        evalRun.setCreatedBy(createdBy);
        evalRun.setCreatedAt(OffsetDateTime.now());
        evalRunRepository.save(evalRun);

        return evalRunMapper.toResponse(evalRun);
    }

    @Override
    @Transactional(readOnly = true)
    public EvalRunResponse getEvalRun(String tenantNanoId, String nanoId) throws BadRequestException {
        EvalRun evalRun = findEvalRun(tenantNanoId, nanoId);
        return evalRunMapper.toResponse(evalRun);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EvalScenarioResultResponse> listScenarioResults(String tenantNanoId, String nanoId,
                                                                         String verdict, String reviewStatus,
                                                                         int page, int size) throws BadRequestException {
        findEvalRun(tenantNanoId, nanoId);

        Page<EvalScenarioResult> resultsPage = evalScenarioResultRepository.findAllByEvalRunNanoId(
                tenantNanoId, nanoId,
                blankToNull(verdict),
                blankToNull(reviewStatus),
                PageRequest.of(page, size)
        );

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

    @Override
    @Transactional
    public EvalRunResponse cancelEvalRun(String tenantNanoId, String nanoId) throws BadRequestException {
        EvalRun evalRun = findEvalRun(tenantNanoId, nanoId);
        if (!"pending".equals(evalRun.getStatus()) && !"running".equals(evalRun.getStatus())) {
            throw new BadRequestException("Only pending or running eval runs can be cancelled");
        }
        evalRun.setStatus("cancelled");
        evalRun.setUpdatedAt(OffsetDateTime.now());
        evalRunRepository.save(evalRun);
        return evalRunMapper.toResponse(evalRun);
    }

    private EvalRun findEvalRun(String tenantNanoId, String nanoId) throws BadRequestException {
        Optional<EvalRun> runOptional = evalRunRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId);
        if (runOptional.isEmpty()) {
            throw new BadRequestException("Eval run not found");
        }
        return runOptional.get();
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

    private ScenarioSet resolveScenarioSet(String tenantNanoId, String scenarioSetNanoId) throws BadRequestException {
        if (scenarioSetNanoId == null || scenarioSetNanoId.isBlank()) {
            return null;
        }
        Optional<ScenarioSet> setOptional = scenarioSetRepository.findByTenantNanoIdAndNanoId(tenantNanoId, scenarioSetNanoId);
        if (setOptional.isEmpty()) {
            throw new BadRequestException("Scenario set not found for tenant");
        }
        return setOptional.get();
    }

    private EvalRun resolveCompareRun(String tenantNanoId, String compareRunNanoId) throws BadRequestException {
        if (compareRunNanoId == null || compareRunNanoId.isBlank()) {
            return null;
        }
        Optional<EvalRun> runOptional = evalRunRepository.findByTenantNanoIdAndNanoId(tenantNanoId, compareRunNanoId);
        if (runOptional.isEmpty()) {
            throw new BadRequestException("Compare eval run not found for tenant");
        }
        return runOptional.get();
    }

    private User resolveUser(String userNanoId) {
        if (userNanoId == null || userNanoId.isBlank()) {
            return null;
        }
        return userRepository.findByNanoId(userNanoId).orElse(null);
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value;
    }
}
