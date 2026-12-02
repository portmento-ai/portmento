resource "aws_db_instance" "rds_instance" {
  identifier                  = "${var.environment}-rds-instance"
  allocated_storage           = var.allocated_storage
  engine                      = var.engine
  engine_version              = var.engine_version
  instance_class              = var.instance_class
  db_name                     = var.db_name
  username                    = var.username
  manage_master_user_password = true
  parameter_group_name        = var.parameter_group_name
  publicly_accessible         = var.publicly_accessible
  db_subnet_group_name        = var.subnet_group_name
  vpc_security_group_ids      = var.security_group_ids

  tags = {
    Environment = var.environment
    Name        = "${var.environment}-rds"
  }
}