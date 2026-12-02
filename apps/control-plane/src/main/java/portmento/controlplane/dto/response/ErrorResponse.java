package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.Map;

@Getter
@Builder
public class ErrorResponse {

    private String code;
    private String message;
    private Map<String, String> validationErrors;
    private OffsetDateTime timestamp;
}
