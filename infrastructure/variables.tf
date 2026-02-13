variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project prefix"
  type        = string
  default     = "complif-kyb"
}

variable "vpc_cidr" {
  description = "Main VPC CIDR"
  type        = string
  default     = "10.20.0.0/16"
}

variable "availability_zones" {
  description = "AZs used for subnets"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDRs"
  type        = list(string)
  default     = ["10.20.1.0/24", "10.20.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "Private subnet CIDRs"
  type        = list(string)
  default     = ["10.20.101.0/24", "10.20.102.0/24"]
}

variable "instance_type" {
  description = "EC2 type for backend"
  type        = string
  default     = "t3.micro"
}

variable "backend_ami_id" {
  description = "AMI ID for backend EC2"
  type        = string
}

variable "db_name" {
  description = "PostgreSQL DB name"
  type        = string
  default     = "complifkyb"
}

variable "db_username" {
  description = "PostgreSQL username"
  type        = string
  default     = "complifadmin"
}

variable "db_password" {
  description = "PostgreSQL password"
  type        = string
  sensitive   = true
}
