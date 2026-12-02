package portmento.controlplane.controllers;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import portmento.controlplane.constants.ApiPaths;
import portmento.controlplane.dto.request.CreateChatSessionRequest;
import portmento.controlplane.dto.response.ChatSessionResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.exceptions.BadRequestException;
import portmento.controlplane.services.ChatSessionService;

import java.util.List;


@RestController
@RequestMapping(ApiPaths.V1_CHAT_SESSIONS)
public class ChatSessionController {

    private final ChatSessionService chatSessionService;

    public ChatSessionController(ChatSessionService chatSessionService) {
        this.chatSessionService = chatSessionService;
    }

    @PostMapping(produces = "application/json")
    public ResponseEntity<RestResponse> createChatSession(@Valid @RequestBody CreateChatSessionRequest request)
            throws BadRequestException {
        ChatSessionResponse response = chatSessionService.createChatSession(request);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.CREATED);
    }

    @GetMapping(value = "/{sessionId}", produces = "application/json")
    public ResponseEntity<RestResponse> getChatSession(@PathVariable String sessionId,
                                                       @RequestHeader(ApiPaths.TENANT_ID_HEADER) String tenantNanoId)
            throws BadRequestException {
        ChatSessionResponse response = chatSessionService.getChatSession(tenantNanoId, sessionId);
        return new ResponseEntity<>(RestResponse.success().setPayload(response), HttpStatus.OK);
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<RestResponse> getChatSessions(@RequestParam String tenantNanoId,
                                                        @RequestParam String endUserNanoId) throws BadRequestException {
        List<ChatSessionResponse> responses = chatSessionService.getChatSessions(tenantNanoId, endUserNanoId);
        return new ResponseEntity<>(RestResponse.success().setPayload(responses), HttpStatus.OK);
    }
}
