variable "environment" {
  description = "Environment name (e.g., dev, uat, prod)"
  type        = string
}

variable "repository_url" {
  description = "ECR repository URL for App Runner"
  type        = string
}