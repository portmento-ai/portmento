variable "environment" {
  description = "The environment for the resources (e.g., dev, uat, prod)"
  type        = string
}

variable "account_id" {
  description = "The AWS account ID"
  type        = string
}

variable "name" {
  description = "The name suffix for the S3 bucket"
  type        = string
  default     = "s3-bucket"
}