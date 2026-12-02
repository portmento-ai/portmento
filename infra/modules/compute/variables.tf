variable "environment" {
  description = "Deployment environment name"
  type        = string
}

variable "name" {
  description = "Logical name for the instance"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where the instance security group will be created"
  type        = string
}

variable "subnet_id" {
  description = "Subnet ID where the instance will be launched"
  type        = string
}

variable "ssh_cidr_block" {
  description = "CIDR block allowed to SSH to the instance"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.medium"
}

variable "ami_id" {
  description = "Optional AMI ID override"
  type        = string
  default     = null
}

variable "associate_public_ip_address" {
  description = "Whether to associate a public IP address to the instance"
  type        = bool
  default     = true
}

variable "key_name" {
  description = "Optional EC2 key pair name"
  type        = string
  default     = null
}

variable "user_data" {
  description = "Optional user data script"
  type        = string
  default     = null
}

variable "root_volume_size" {
  description = "Root EBS volume size in GiB"
  type        = number
  default     = 30
}
