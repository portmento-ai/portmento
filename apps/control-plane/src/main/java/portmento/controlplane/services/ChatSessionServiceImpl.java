package portmento.controlplane.services;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import portmento.controlplane.components.SessionIdGenerator;
import portmento.controlplane.domain.Agent;
import portmento.controlplane.domain.AgentSession;
import portmento.controlplane.domain.AgentSessionMetadata;
import portmento.controlplane.domain.EndUser;
import portmento.controlplane.dto.request.CreateChatSessionRequest;
import portmento.controlplane.dto.response.ChatSessionResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.mappers.ChatSessionMapper;
import portmento.controlplane.repository.AgentRepository;
import portmento.controlplane.repository.AgentSessionMetadataRepository;
import portmento.controlplane.repository.AgentSessionRepository;
import portmento.controlplane.repository.EndUserRepository;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ChatSessionServiceImpl implements ChatSessionService {

    private final AgentSessionRepository agentSessionRepository;
    private final AgentSessionMetadataRepository agentSessionMetadataRepository;
    private final AgentRepository agentRepository;
    private final EndUserRepository endUserRepository;
    private final ChatSessionMapper chatSessionMapper;
    private final SessionIdGenerator sessionIdGenerator;

    public ChatSessionServiceImpl(AgentSessionRepository agentSessionRepository,
                                  AgentSessionMetadataRepository agentSessionMetadataRepository,
                                  AgentRepository agentRepository,
                                  EndUserRepository endUserRepository,
                                  ChatSessionMapper chatSessionMapper,
                                  SessionIdGenerator sessionIdGenerator) {
        this.agentSessionRepository = agentSessionRepository;
        this.agentSessionMetadataRepository = agentSessionMetadataRepository;
        this.agentRepository = agentRepository;
        this.endUserRepository = endUserRepository;
        this.chatSessionMapper = chatSessionMapper;
        this.sessionIdGenerator = sessionIdGenerator;
    }

    @Override
    @Transactional
    public ChatSessionResponse createChatSession(CreateChatSessionRequest request) throws BadRequestException {
        Agent agent = getAgent(request.getTenantNanoId(), request.getAgentNanoId());
        EndUser endUser = getEndUser(request.getTenantNanoId(), request.getEndUserNanoId());
        validateTenantConsistency(agent, endUser);

        String sessionId = sessionIdGenerator.generate();
        long now = Instant.now().toEpochMilli();
        OffsetDateTime nowDateTime = OffsetDateTime.ofInstant(Instant.ofEpochMilli(now), ZoneOffset.UTC);

        AgentSession session = new AgentSession();
        session.setSessionId(sessionId);
        session.setSessionType(request.getSessionType());
        session.setAgentId(agent.getNanoId());
        session.setUserId(resolveUserId(request, endUser));
        session.setSessionData(request.getSessionData());
        session.setAgentData(request.getAgentData());
        session.setTeamData(request.getTeamData());
        session.setWorkflowData(request.getWorkflowData());
        session.setMetadata(request.getMetadata());
        session.setRuns(request.getRuns());
        session.setSummary(request.getSummary());
        session.setCreatedAt(now);
        session.setUpdatedAt(now);
        agentSessionRepository.save(session);

        AgentSessionMetadata sessionMetadata = new AgentSessionMetadata();
        sessionMetadata.setSessionId(sessionId);
        sessionMetadata.setAgent(agent);
        sessionMetadata.setEndUser(endUser);
        sessionMetadata.setCreatedAt(nowDateTime);
        sessionMetadata.setModel(resolveModel(request, agent));
        sessionMetadata.setModelProvider(resolveModelProvider(request, agent));
        agentSessionMetadataRepository.save(sessionMetadata);

        return chatSessionMapper.toResponse(session, sessionMetadata);
    }

    @Override
    @Transactional(readOnly = true)
    public ChatSessionResponse getChatSession(String tenantNanoId, String sessionId) throws BadRequestException {
        AgentSession session = getSession(sessionId);
        AgentSessionMetadata sessionMetadata = getSessionMetadata(tenantNanoId, sessionId);
        return chatSessionMapper.toResponse(session, sessionMetadata);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatSessionResponse> getChatSessions(String tenantNanoId, String endUserNanoId) throws BadRequestException {
        getEndUser(tenantNanoId, endUserNanoId);
        List<AgentSessionMetadata> sessionMetadataList = agentSessionMetadataRepository
                .findAllByTenantNanoIdAndEndUserNanoId(tenantNanoId, endUserNanoId, PageRequest.of(0, 50));
        List<String> sessionIds = new ArrayList<>();
        for (AgentSessionMetadata sessionMetadata : sessionMetadataList) {
            sessionIds.add(sessionMetadata.getSessionId());
        }

        List<AgentSession> sessions = agentSessionRepository.findAllBySessionIdIn(sessionIds);
        Map<String, AgentSession> sessionMap = new HashMap<>();
        for (AgentSession session : sessions) {
            sessionMap.put(session.getSessionId(), session);
        }

        List<ChatSessionResponse> responses = new ArrayList<>();
        for (AgentSessionMetadata sessionMetadata : sessionMetadataList) {
            AgentSession session = sessionMap.get(sessionMetadata.getSessionId());
            if (session != null) {
                responses.add(chatSessionMapper.toResponse(session, sessionMetadata));
            }
        }
        return responses;
    }

    private Agent getAgent(String tenantNanoId, String agentNanoId) throws BadRequestException {
        Optional<Agent> agentOptional = agentRepository.findByTenant_NanoIdAndNanoIdAndIsActiveTrue(tenantNanoId, agentNanoId);
        if (agentOptional.isEmpty()) {
            throw new BadRequestException("Active agent not found for tenant");
        }
        return agentOptional.get();
    }

    private EndUser getEndUser(String tenantNanoId, String endUserNanoId) throws BadRequestException {
        Optional<EndUser> endUserOptional = endUserRepository.findByTenant_NanoIdAndNanoIdAndIsActiveTrue(tenantNanoId, endUserNanoId);
        if (endUserOptional.isEmpty()) {
            throw new BadRequestException("Active end user not found for tenant");
        }
        return endUserOptional.get();
    }

    private AgentSession getSession(String sessionId) throws BadRequestException {
        Optional<AgentSession> sessionOptional = agentSessionRepository.findById(sessionId);
        if (sessionOptional.isEmpty()) {
            throw new BadRequestException("Chat session not found");
        }
        return sessionOptional.get();
    }

    private AgentSessionMetadata getSessionMetadata(String tenantNanoId, String sessionId) throws BadRequestException {
        Optional<AgentSessionMetadata> sessionMetadataOptional =
                agentSessionMetadataRepository.findByTenantNanoIdAndSessionId(tenantNanoId, sessionId);
        if (sessionMetadataOptional.isEmpty()) {
            throw new BadRequestException("Chat session not found for tenant");
        }
        return sessionMetadataOptional.get();
    }

    private void validateTenantConsistency(Agent agent, EndUser endUser) throws BadRequestException {
        if (!agent.getTenant().getId().equals(endUser.getTenant().getId())) {
            throw new BadRequestException("Agent and end user must belong to the same tenant");
        }
    }

    private String resolveUserId(CreateChatSessionRequest request, EndUser endUser) {
        if (request.getUserId() != null && !request.getUserId().isBlank()) {
            return request.getUserId();
        }
        return endUser.getNanoId();
    }

    private String resolveModel(CreateChatSessionRequest request, Agent agent) {
        if (request.getModel() != null && !request.getModel().isBlank()) {
            return request.getModel();
        }
        return agent.getModel();
    }

    private String resolveModelProvider(CreateChatSessionRequest request, Agent agent) {
        if (request.getModelProvider() != null && !request.getModelProvider().isBlank()) {
            return request.getModelProvider();
        }
        return agent.getModelProvider();
    }
}
