variable "environment" {
  description = "The environment for this RDS instance (e.g., uat, prod)"
  type        = string
}

variable "allocated_storage" {
  description = "RDS storage size in GB"
  type        = number
}

variable "engine" {
  description = "RDS database engine"
  type        = string
}

variable "engine_version" {
  description = "RDS database engine version"
  type        = string
}

variable "instance_class" {
  description = "RDS instance class"
  type        = string
}

variable "db_name" {
  description = "Name of the RDS database"
  type        = string
}

variable "username" {
  description = "Master username for RDS"
  type        = string
}


variable "parameter_group_name" {
  description = "RDS parameter group name"
  type        = string
  default     = null
}

variable "publicly_accessible" {
  description = "Whether the RDS instance should be publicly accessible"
  type        = bool
  default     = false
}

variable "subnet_group_name" {
  description = "RDS Subnet Group Name"
  type        = string
}

variable "security_group_ids" {
  description = "List of security group IDs for the RDS instance"
  type        = list(string)
}
