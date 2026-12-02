variable "environment" {
  description = "The environment for this VPC (e.g., uat, prod)"
  type        = string
}

variable "cidr_block" {
  description = "CIDR block for the VPC"
  type        = string
}

variable "public_subnets" {
  description = "Mapping of Availability Zones to public subnet CIDR blocks"
  type        = map(string)
}

variable "private_subnets" {
  description = "Mapping of Availability Zones to private subnet CIDR blocks"
  type        = map(string)
}

variable "trusted_ip" {
  description = "Trusted IP address for SSH access to bastion"
  type        = string
}