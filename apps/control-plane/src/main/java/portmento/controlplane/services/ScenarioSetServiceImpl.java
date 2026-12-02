package portmento.controlplane.services;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.domain.ScenarioSet;
import portmento.controlplane.domain.ScenarioSetMember;
import portmento.controlplane.domain.ScenarioVersion;
import portmento.controlplane.domain.Tenant;
import portmento.controlplane.domain.User;
import portmento.controlplane.dto.request.AddScenarioSetMemberRequest;
import portmento.controlplane.dto.request.CreateScenarioSetRequest;
import portmento.controlplane.dto.response.PagedResponse;
import portmento.controlplane.dto.response.ScenarioSetResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.ScenarioMapper;
import portmento.controlplane.repository.ScenarioSetMemberRepository;
import portmento.controlplane.repository.ScenarioSetRepository;
import portmento.controlplane.repository.ScenarioVersionRepository;
import portmento.controlplane.repository.TenantRepository;
import portmento.controlplane.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ScenarioSetServiceImpl implements ScenarioSetService {

    private final ScenarioSetRepository scenarioSetRepository;
    private final ScenarioSetMemberRepository scenarioSetMemberRepository;
    private final ScenarioVersionRepository scenarioVersionRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final ScenarioMapper scenarioMapper;

    public ScenarioSetServiceImpl(ScenarioSetRepository scenarioSetRepository,
                                  ScenarioSetMemberRepository scenarioSetMemberRepository,
                                  ScenarioVersionRepository scenarioVersionRepository,
                                  TenantRepository tenantRepository,
                                  UserRepository userRepository,
                                  ScenarioMapper scenarioMapper) {
        this.scenarioSetRepository = scenarioSetRepository;
        this.scenarioSetMemberRepository = scenarioSetMemberRepository;
        this.scenarioVersionRepository = scenarioVersionRepository;
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.scenarioMapper = scenarioMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ScenarioSetResponse> listScenarioSets(String tenantNanoId, int page, int size) {
        Page<ScenarioSet> setsPage = scenarioSetRepository.findAllByTenantNanoId(tenantNanoId, PageRequest.of(page, size));

        List<ScenarioSetResponse> items = setsPage.getContent().stream()
                .map(ss -> {
                    List<ScenarioSetMember> members = scenarioSetMemberRepository.findAllByScenarioSetNanoId(ss.getNanoId());
                    return scenarioMapper.toSetResponse(ss, members);
                })
                .toList();

        return PagedResponse.<ScenarioSetResponse>builder()
                .items(items)
                .totalItems(setsPage.getTotalElements())
                .totalPages(setsPage.getTotalPages())
                .page(page)
                .size(size)
                .build();
    }

    @Override
    @Transactional
    public ScenarioSetResponse createScenarioSet(String tenantNanoId, CreateScenarioSetRequest request) throws BadRequestException {
        Tenant tenant = getTenant(tenantNanoId);
        User createdBy = resolveUser(request.getCreatedByUserNanoId());
        OffsetDateTime now = OffsetDateTime.now();

        ScenarioSet scenarioSet = new ScenarioSet();
        scenarioSet.setNanoId(UUID.randomUUID().toString());
        scenarioSet.setTenant(tenant);
        scenarioSet.setName(request.getName());
        scenarioSet.setDescription(request.getDescription());
        scenarioSet.setVersion(1);
        scenarioSet.setIsActive(true);
        scenarioSet.setCreatedBy(createdBy);
        scenarioSet.setCreatedAt(now);
        scenarioSetRepository.save(scenarioSet);

        return scenarioMapper.toSetResponse(scenarioSet, List.of());
    }

    @Override
    @Transactional(readOnly = true)
    public ScenarioSetResponse getScenarioSet(String tenantNanoId, String nanoId) throws BadRequestException {
        ScenarioSet scenarioSet = findScenarioSet(tenantNanoId, nanoId);
        List<ScenarioSetMember> members = scenarioSetMemberRepository.findAllByScenarioSetNanoId(nanoId);
        return scenarioMapper.toSetResponse(scenarioSet, members);
    }

    @Override
    @Transactional
    public ScenarioSetResponse addMember(String tenantNanoId, String nanoId, AddScenarioSetMemberRequest request) throws BadRequestException {
        ScenarioSet scenarioSet = findScenarioSet(tenantNanoId, nanoId);

        Optional<ScenarioVersion> versionOptional = scenarioVersionRepository.findByNanoIdAndTenantNanoId(
                request.getScenarioVersionNanoId(), tenantNanoId);
        if (versionOptional.isEmpty()) {
            throw new BadRequestException("Scenario version not found for tenant");
        }
        ScenarioVersion scenarioVersion = versionOptional.get();

        Optional<ScenarioSetMember> existing = scenarioSetMemberRepository
                .findByScenarioSetNanoIdAndScenarioVersionNanoId(nanoId, request.getScenarioVersionNanoId());
        if (existing.isPresent()) {
            throw new BadRequestException("Scenario version is already in this set");
        }

        Integer maxSortOrder = scenarioSetMemberRepository.findMaxSortOrderByScenarioSetNanoId(nanoId);

        ScenarioSetMember member = new ScenarioSetMember();
        member.setScenarioSet(scenarioSet);
        member.setScenarioVersion(scenarioVersion);
        member.setSortOrder(maxSortOrder + 1);
        scenarioSetMemberRepository.save(member);

        scenarioSet.setUpdatedAt(OffsetDateTime.now());
        scenarioSetRepository.save(scenarioSet);

        List<ScenarioSetMember> members = scenarioSetMemberRepository.findAllByScenarioSetNanoId(nanoId);
        return scenarioMapper.toSetResponse(scenarioSet, members);
    }

    @Override
    @Transactional
    public ScenarioSetResponse removeMember(String tenantNanoId, String nanoId, String scenarioVersionNanoId) throws BadRequestException {
        ScenarioSet scenarioSet = findScenarioSet(tenantNanoId, nanoId);

        Optional<ScenarioSetMember> memberOptional = scenarioSetMemberRepository
                .findByScenarioSetNanoIdAndScenarioVersionNanoId(nanoId, scenarioVersionNanoId);
        if (memberOptional.isEmpty()) {
            throw new BadRequestException("Scenario version not found in this set");
        }

        scenarioSetMemberRepository.delete(memberOptional.get());

        scenarioSet.setUpdatedAt(OffsetDateTime.now());
        scenarioSetRepository.save(scenarioSet);

        List<ScenarioSetMember> members = scenarioSetMemberRepository.findAllByScenarioSetNanoId(nanoId);
        return scenarioMapper.toSetResponse(scenarioSet, members);
    }

    private ScenarioSet findScenarioSet(String tenantNanoId, String nanoId) throws BadRequestException {
        Optional<ScenarioSet> setOptional = scenarioSetRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId);
        if (setOptional.isEmpty()) {
            throw new BadRequestException("Scenario set not found");
        }
        return setOptional.get();
    }

    private Tenant getTenant(String tenantNanoId) throws BadRequestException {
        Optional<Tenant> tenantOptional = tenantRepository.findByNanoId(tenantNanoId);
        if (tenantOptional.isEmpty()) {
            throw new BadRequestException("Tenant not found");
        }
        return tenantOptional.get();
    }

    private User resolveUser(String userNanoId) {
        if (userNanoId == null || userNanoId.isBlank()) {
            return null;
        }
        return userRepository.findByNanoId(userNanoId).orElse(null);
    }
}
