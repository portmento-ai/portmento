provider "aws" {
  region  = "eu-central-1"
  profile = "portmento"
}

data "aws_caller_identity" "current" {}

output "deploying_to_account" {
  value = "Account: ${data.aws_caller_identity.current.account_id} | ARN: ${data.aws_caller_identity.current.arn}"
}

module "cognito" {
  source                     = "../../modules/cognito"
  environment                = "dev"
  user_pool_name             = "dev-user-pool"
  app_client_name            = "portmento-frontend-dev"
  email_verification_message = "Your verification code is {####}"
  email_verification_subject = "Verification Code"
  user_pool_domain           = "portmento-auth-dev" # Must be globally unique
}

