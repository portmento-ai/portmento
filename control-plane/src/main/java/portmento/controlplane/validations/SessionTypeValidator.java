package portmento.controlplane.validations;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SessionTypeValidator implements ConstraintValidator<ValidSessionType, String> {

    private static final String SESSION_TYPE_PATTERN = "^[a-z][a-z0-9_]*$";

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }
        return value.matches(SESSION_TYPE_PATTERN);
    }
}
