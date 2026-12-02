#!/bin/bash

# Set the module directory
MODULE_DIR="modules/rds"

# Create the directory structure
mkdir -p $MODULE_DIR

# Create `main.tf`
cat <<EOF > $MODULE_DIR/main.tf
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

variable "password" {
  description = "Master password for RDS"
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

resource "aws_db_instance" "rds_instance" {
  allocated_storage      = var.allocated_storage
  engine                 = var.engine
  engine_version         = var.engine_version
  instance_class         = var.instance_class
  name                   = var.db_name
  username               = var.username
  password               = var.password
  parameter_group_name   = var.parameter_group_name
  publicly_accessible    = var.publicly_accessible
  db_subnet_group_name   = var.subnet_group_name
  vpc_security_group_ids = var.security_group_ids

  tags = {
    Environment = var.environment
    Name        = "${var.environment}-rds"
  }
}
EOF

# Create `variables.tf`
cat <<EOF > $MODULE_DIR/variables.tf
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

variable "password" {
  description = "Master password for RDS"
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
EOF

# Create `outputs.tf`
cat <<EOF > $MODULE_DIR/outputs.tf
output "rds_endpoint" {
  description = "The connection endpoint for the RDS instance"
  value       = aws_db_instance.rds_instance.endpoint
}

output "rds_instance_id" {
  description = "The ID of the RDS instance"
  value       = aws_db_instance.rds_instance.id
}

output "rds_arn" {
  description = "The ARN of the RDS instance"
  value       = aws_db_instance.rds_instance.arn
}
EOF

# Confirmation message
echo "RDS module files created in $MODULE_DIR"