# Dev Environment

This environment is configured for the offshore development team with a Cognito user pool clone in `us-east-1` region.

## Deployment

```bash
cd environments/dev
terraform init
terraform plan
terraform apply
```

## Key Differences from Prod

- **Region**: us-east-1 (vs ap-southeast-2 for prod)
- **Cognito Domain**: portmento-dev (vs portmento-prod)
- **VPC CIDR**: 10.1.0.0/16 (vs 10.0.0.0/16 for prod)
- **User Pool**: dev-user-pool (vs prod-user-pool)