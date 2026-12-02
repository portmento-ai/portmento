# Spring Boot Development Guidelines

This is a multi-maven project where each module is a microservice. It uses hibernate as an ORM.

API Gateway definitions are stored in /api. This definitions file is really long, don't try to read the whole file into
context.

## Spring Annotations

### Controller Structure
```java
@RestController
@RequestMapping("v1/journey")
public class JourneyController {

    private static final Logger log = LoggerFactory.getLogger(JourneyController.class);
    private final JourneyService journeyService;
    private final QuoteService quoteService;

    @Autowired
    public JourneyController(JourneyService journeyService, QuoteService quoteService) {
        this.journeyService = journeyService;
        this.quoteService = quoteService;
    }
    
    @GetMapping(value = "/leg-services", produces = "application/json")
    public ResponseEntity<RestResponse> getLegService()  {
        List<LegServiceDTO> legServices = journeyService.getLegServices();
        return new ResponseEntity<>(RestResponse.success().setPayload(legServices), HttpStatus.OK);
    }
}
```

## HTTP Response Format
Use ResponseEntity with RestResponse wrapper:
```java
return new ResponseEntity<>(RestResponse.success().setPayload(legServices), HttpStatus.OK);
```

## DTOs
Always create separate request and response DTOs for each API endpoint

## Service Layer Architecture

### Service Interface
```java
public interface JourneyService {
    List<CarrierServicesDTO> getCarriers();
    List<LegServiceDTO> getLegServices();
}
```

### Service Implementation
```java
@Service
public class JourneyServiceImpl implements JourneyService {
    // Implementation
}
```


## Repository Query Format
Use triple quote notation for SQL queries:
Be careful of N+1 query problems and MultipleBagExceptions
Prioritise join fetch.

## Important Notes

- Don't use orElseThrows
- Use BadRequestException in place of NotFoundException
- Don't use complex streams
- Use LOMBOK
- No step comments like step 1...step n
- No comments to the prompter or initiator - only for future readers
- Never expose internal DB ids (int ID PKs) only UUIDs are allowed
- Use Jakarata not javax.
- Never use field injection. Always use constructor injection:
