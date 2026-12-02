package portmento.controlplane.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.domain.EvalReviewLog;
import portmento.controlplane.domain.EvalScenarioResult;
import portmento.controlplane.domain.Tenant;
import portmento.controlplane.domain.User;
import portmento.controlplane.dto.request.SubmitReviewRequest;
import portmento.controlplane.dto.response.EvalReviewLogResponse;
import portmento.controlplane.dto.response.EvalScenarioResultDetailResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.EvalScenarioResultMapper;
import portmento.controlplane.repository.EvalReviewLogRepository;
import portmento.controlplane.repository.EvalScenarioResultRepository;
import portmento.controlplane.repository.TenantRepository;
import portmento.controlplane.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class EvalScenarioResultServiceImpl implements EvalScenarioResultService {

    private static final Set<String> VALID_REVIEW_ACTIONS = Set.of(
            "approved", "rejected", "disputed", "skipped", "note_added", "score_changed"
    );

    private final EvalScenarioResultRepository evalScenarioResultRepository;
    private final EvalReviewLogRepository evalReviewLogRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final EvalScenarioResultMapper evalScenarioResultMapper;

    public EvalScenarioResultServiceImpl(EvalScenarioResultRepository evalScenarioResultRepository,
                                         EvalReviewLogRepository evalReviewLogRepository,
                                         TenantRepository tenantRepository,
                                         UserRepository userRepository,
                                         EvalScenarioResultMapper evalScenarioResultMapper) {
        this.evalScenarioResultRepository = evalScenarioResultRepository;
        this.evalReviewLogRepository = evalReviewLogRepository;
        this.tenantRepository = tenantRepository;
        this.userRepository = userRepository;
        this.evalScenarioResultMapper = evalScenarioResultMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public EvalScenarioResultDetailResponse getScenarioResult(String tenantNanoId, String nanoId) throws BadRequestException {
        EvalScenarioResult result = findResult(tenantNanoId, nanoId);
        return evalScenarioResultMapper.toDetailResponse(result);
    }

    @Override
    @Transactional
    public EvalScenarioResultDetailResponse submitReview(String tenantNanoId, String nanoId, SubmitReviewRequest request) throws BadRequestException {
        if (!VALID_REVIEW_ACTIONS.contains(request.getAction())) {
            throw new BadRequestException("Invalid review action: " + request.getAction());
        }

        User reviewer = getReviewer(request.getReviewerUserNanoId());
        Tenant tenant = getTenant(tenantNanoId);
        EvalScenarioResult result = findResult(tenantNanoId, nanoId);

        String oldStatus = result.getReviewStatus();
        Integer oldScore = result.getReviewScore();
        OffsetDateTime now = OffsetDateTime.now();

        String newStatus = resolveNewStatus(request.getAction(), oldStatus);
        result.setReviewStatus(newStatus);
        result.setReviewedBy(reviewer);
        result.setReviewedAt(now);
        if (request.getScore() != null) {
            result.setReviewScore(request.getScore());
        }
        if (request.getNotes() != null) {
            result.setReviewNotes(request.getNotes());
        }
        result.setUpdatedAt(now);
        evalScenarioResultRepository.save(result);

        EvalReviewLog log = new EvalReviewLog();
        log.setTenant(tenant);
        log.setEvalScenarioResult(result);
        log.setAction(request.getAction());
        log.setOldReviewStatus(oldStatus);
        log.setNewReviewStatus(newStatus);
        log.setOldScore(oldScore);
        log.setNewScore(result.getReviewScore());
        log.setNotes(request.getNotes());
        log.setReviewedBy(reviewer);
        log.setCreatedAt(now);
        evalReviewLogRepository.save(log);

        return evalScenarioResultMapper.toDetailResponse(result);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EvalReviewLogResponse> getReviewLog(String tenantNanoId, String nanoId) throws BadRequestException {
        findResult(tenantNanoId, nanoId);
        List<EvalReviewLog> logs = evalReviewLogRepository.findAllByScenarioResultNanoId(tenantNanoId, nanoId);
        return logs.stream().map(evalScenarioResultMapper::toReviewLogResponse).toList();
    }

    private EvalScenarioResult findResult(String tenantNanoId, String nanoId) throws BadRequestException {
        Optional<EvalScenarioResult> resultOptional = evalScenarioResultRepository.findByTenantNanoIdAndNanoId(tenantNanoId, nanoId);
        if (resultOptional.isEmpty()) {
            throw new BadRequestException("Eval scenario result not found");
        }
        return resultOptional.get();
    }

    private User getReviewer(String userNanoId) throws BadRequestException {
        Optional<User> userOptional = userRepository.findByNanoId(userNanoId);
        if (userOptional.isEmpty()) {
            throw new BadRequestException("Reviewer user not found");
        }
        return userOptional.get();
    }

    private Tenant getTenant(String tenantNanoId) throws BadRequestException {
        Optional<Tenant> tenantOptional = tenantRepository.findByNanoId(tenantNanoId);
        if (tenantOptional.isEmpty()) {
            throw new BadRequestException("Tenant not found");
        }
        return tenantOptional.get();
    }

    private String resolveNewStatus(String action, String currentStatus) {
        return switch (action) {
            case "approved" -> "approved";
            case "rejected" -> "rejected";
            case "disputed" -> "disputed";
            case "skipped" -> "skipped";
            default -> currentStatus;
        };
    }
}
