output "instance_id" {
  description = "EC2 instance ID"
  value       = aws_instance.this.id
}

output "public_ip" {
  description = "Public IP address assigned to the instance"
  value       = aws_instance.this.public_ip
}

output "private_ip" {
  description = "Private IP address assigned to the instance"
  value       = aws_instance.this.private_ip
}

output "security_group_id" {
  description = "Security group attached to the instance"
  value       = aws_security_group.instance.id
}
