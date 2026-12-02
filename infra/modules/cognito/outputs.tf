output "user_pool_id" {
  description = "The ID of the Cognito user pool"
  value       = aws_cognito_user_pool.user_pool.id
}

output "app_client_id" {
  description = "The ID of the Cognito app client"
  value       = aws_cognito_user_pool_client.portmento_frontend.id
}

output "user_pool_domain" {
  description = "The domain of the Cognito user pool"
  value       = aws_cognito_user_pool_domain.user_pool_domain.domain
}
