output "vpc_id" {
  value = aws_vpc.main.id
}

output "public_subnet_ids" {
  value = values(aws_subnet.public)[*].id
}

output "private_subnet_ids" {
  value = values(aws_subnet.private)[*].id
}

output "lambda_sg_id" {
  value = aws_security_group.lambda_sg.id
}

output "rds_sg_id" {
  value       = aws_security_group.rds_sg.id
  description = "Security Group ID for the RDS instance"
}

output "rds_subnet_group_name" {
  value = aws_db_subnet_group.rds_subnet_group.name
}