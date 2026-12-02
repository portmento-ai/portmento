package portmento.controlplane.dto.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RestResponse {

    private boolean success;
    private Object payload;
    private ErrorResponse error;

    public static RestResponse success() {
        RestResponse response = new RestResponse();
        response.setSuccess(true);
        return response;
    }

    public static RestResponse failure(ErrorResponse error) {
        RestResponse response = new RestResponse();
        response.setSuccess(false);
        response.setError(error);
        return response;
    }

    public RestResponse setPayload(Object payload) {
        this.payload = payload;
        return this;
    }
}
