package portmento.controlplane.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class PagedResponse<T> {

    private List<T> items;
    private long totalItems;
    private int totalPages;
    private int page;
    private int size;
}
