package portmento.controlplane.validations;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = SessionTypeValidator.class)
public @interface ValidSessionType {

    String message() default "sessionType must be lower snake case";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
