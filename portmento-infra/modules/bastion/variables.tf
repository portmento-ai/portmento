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
