variable "environment" {
  description = "The environment for this ECR repository (e.g., staging, prod)"
  type        = string
}

variable "name" {
  description = "Name of the ECR repository (e.g., agent-runtime, agent-middleware)"
  type        = string
}