package portmento.controlplane.errorhandler;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import portmento.controlplane.dto.response.ErrorResponse;
import portmento.controlplane.dto.response.RestResponse;
import portmento.controlplane.exceptions.BadRequestException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<RestResponse> handleBadRequest(BadRequestException exception) {
        return new ResponseEntity<>(RestResponse.failure(buildError("BAD_REQUEST", exception.getMessage(), null)),
                HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<RestResponse> handleValidation(MethodArgumentNotValidException exception) {
        List<FieldError> fieldErrors = exception.getBindingResult().getFieldErrors();
        Map<String, String> validationErrors = new LinkedHashMap<>();
        for (FieldError fieldError : fieldErrors) {
            validationErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }

        return new ResponseEntity<>(RestResponse.failure(buildError("VALIDATION_ERROR",
                "Validation failed", validationErrors)), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<RestResponse> handleMissingRequestParameter(MissingServletRequestParameterException exception) {
        Map<String, String> validationErrors = new LinkedHashMap<>();
        validationErrors.put(exception.getParameterName(), "Request parameter is required");

        return new ResponseEntity<>(RestResponse.failure(buildError("VALIDATION_ERROR",
                "Validation failed", validationErrors)), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    public ResponseEntity<RestResponse> handleMissingRequestHeader(MissingRequestHeaderException exception) {
        Map<String, String> validationErrors = new LinkedHashMap<>();
        validationErrors.put(exception.getHeaderName(), "Request header is required");

        return new ResponseEntity<>(RestResponse.failure(buildError("VALIDATION_ERROR",
                "Validation failed", validationErrors)), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<RestResponse> handleTypeMismatch(MethodArgumentTypeMismatchException exception) {
        Map<String, String> validationErrors = new LinkedHashMap<>();
        validationErrors.put(exception.getName(), "Invalid request parameter value");

        return new ResponseEntity<>(RestResponse.failure(buildError("VALIDATION_ERROR",
                "Validation failed", validationErrors)), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<RestResponse> handleGeneric(Exception exception) {
        log.error("Unhandled exception", exception);
        return new ResponseEntity<>(RestResponse.failure(buildError("INTERNAL_SERVER_ERROR",
                "Something went wrong", null)), HttpStatus.INTERNAL_SERVER_ERROR);
    }

    private ErrorResponse buildError(String code, String message, Map<String, String> validationErrors) {
        return ErrorResponse.builder()
                .code(code)
                .message(message)
                .validationErrors(validationErrors)
                .timestamp(OffsetDateTime.now())
                .build();
    }
}
