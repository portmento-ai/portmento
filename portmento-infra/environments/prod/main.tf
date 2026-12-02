provider "aws" {
  region  = "ap-southeast-2"
  profile = "portmento"
}

data "aws_caller_identity" "current" {}

output "deploying_to_account" {
  value = "Account: ${data.aws_caller_identity.current.account_id} | ARN: ${data.aws_caller_identity.current.arn}"
}

module "vpc" {
  source      = "../../modules/vpc"
  environment = "prod"
  cidr_block  = "10.0.0.0/16"
  public_subnets = {
    "ap-southeast-2a" = "10.0.1.0/24"
    "ap-southeast-2b" = "10.0.2.0/24"
  }
  private_subnets = {
    "ap-southeast-2a" = "10.0.3.0/24"
    "ap-southeast-2b" = "10.0.4.0/24"
  }
  trusted_ip = "0.0.0.0/0"
}

module "rds" {
  source              = "../../modules/rds"
  environment         = "prod"
  allocated_storage   = 20
  engine              = "postgres"
  engine_version      = "16"
  instance_class      = "db.t3.micro"
  db_name             = "proddb"
  username            = "postgres"
  subnet_group_name   = module.vpc.rds_subnet_group_name
  security_group_ids  = [module.vpc.rds_sg_id]
  publicly_accessible = true
}

module "storage" {
  source      = "../../modules/storage"
  environment = "prod"
  account_id  = "547279162771"
}

module "cognito" {
  source                     = "../../modules/cognito"
  environment                = "prod"
  user_pool_name             = "prod-user-pool"
  app_client_name            = "portmento-frontend"
  email_verification_message = "Your verification code is {####}"
  email_verification_subject = "Verification Code"
  user_pool_domain           = "portmento-prod"
}

module "ecr_agent_runtime" {
  source      = "../../modules/ecr"
  environment = "prod"
  name        = "agent-runtime"
}

module "ecr_agent_middleware" {
  source      = "../../modules/ecr"
  environment = "prod"
  name        = "agent-middleware"
}

module "github_oidc_role" {
  source = "../../modules/github-role"
}

module "app_runner" {
  source         = "../../modules/app-runner"
  environment    = "prod"
  repository_url = module.ecr_agent_runtime.repository_url
}