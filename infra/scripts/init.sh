#!/bin/bash
# Initialize Terraform in the specified environment
ENV=$1
if [ -z "$ENV" ]; then
  echo "Usage: $0 <environment>"
  exit 1
fi

cd ../environments/$ENV
terraform init