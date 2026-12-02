package portmento.controlplane.exceptions;

/**
 * @author Varun
 */
public class BadRequestException extends Exception {

    public BadRequestException(String msg){
        super(msg);
    }
}
