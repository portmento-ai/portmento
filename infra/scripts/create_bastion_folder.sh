#!/bin/bash

# Set the module directory
MODULE_DIR="modules/bastion"

# Create the directory structure
mkdir -p $MODULE_DIR

# Create `main.tf`
cat <<EOF > $MODULE_DIR/main.tf
variable "environment" {
  description = "The environment for this Bastion (e.g., uat, prod)"
  type        = string
}

variable "ami_id" {
  description = "AMI ID for the Bastion instance"
  type        = string
}

variable "instance_type" {
  description = "Instance type for the Bastion host"
  type        = string
  default     = "t2.micro"
}

variable "subnet_id" {
  description = "Subnet ID where the Bastion will be launched"
  type        = string
}

variable "bastion_sg_id" {
  description = "Security Group ID for the Bastion"
  type        = string
}

resource "aws_instance" "bastion" {
  ami           = var.ami_id
  instance_type = var.instance_type
  subnet_id     = var.subnet_id
  security_groups = [var.bastion_sg_id]

  tags = {
    Name        = "\${var.environment}-bastion"
    Environment = var.environment
  }
}

output "bastion_instance_id" {
  value = aws_instance.bastion.id
}

output "bastion_public_ip" {
  value = aws_instance.bastion.public_ip
}
EOF

# Create `variables.tf`
cat <<EOF > $MODULE_DIR/variables.tf
variable "environment" {
  description = "The environment for this Bastion (e.g., uat, prod)"
  type        = string
}

variable "ami_id" {
  description = "AMI ID for the Bastion instance"
  type        = string
}

variable "instance_type" {
  description = "Instance type for the Bastion host"
  type        = string
  default     = "t2.micro"
}

variable "subnet_id" {
  description = "Subnet ID where the Bastion will be launched"
  type        = string
}

variable "bastion_sg_id" {
  description = "Security Group ID for the Bastion"
  type        = string
}
EOF

# Create `outputs.tf`
cat <<EOF > $MODULE_DIR/outputs.tf
output "bastion_instance_id" {
  description = "ID of the Bastion instance"
  value       = aws_instance.bastion.id
}

output "bastion_public_ip" {
  description = "Public IP of the Bastion instance"
  value       = aws_instance.bastion.public_ip
}
EOF

echo "Bastion module files created in $MODULE_DIR"