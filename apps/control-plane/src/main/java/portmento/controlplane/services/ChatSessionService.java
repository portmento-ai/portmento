package portmento.controlplane.services;

import portmento.controlplane.dto.request.CreateChatSessionRequest;
import portmento.controlplane.dto.response.ChatSessionResponse;
import portmento.controlplane.exceptions.BadRequestException;

import java.util.List;

public interface ChatSessionService {

    ChatSessionResponse createChatSession(CreateChatSessionRequest request) throws BadRequestException;

    ChatSessionResponse getChatSession(String tenantNanoId, String sessionId) throws BadRequestException;

    List<ChatSessionResponse> getChatSessions(String tenantNanoId, String endUserNanoId) throws BadRequestException;
}
