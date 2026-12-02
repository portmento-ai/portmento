variable "environment" {
  description = "The environment for this Cognito user pool (e.g., uat, prod)"
  type        = string
}

variable "user_pool_name" {
  description = "Name of the Cognito user pool"
  type        = string
}

variable "app_client_name" {
  description = "Name of the Cognito app client"
  type        = string
}

variable "email_verification_message" {
  description = "Email verification message for Cognito user pool"
  type        = string
}

variable "email_verification_subject" {
  description = "Email verification subject for Cognito user pool"
  type        = string
}

variable "user_pool_domain" {
  description = "The domain of the Cognito user pool"
  type        = string
}
