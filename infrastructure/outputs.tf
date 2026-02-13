output "vpc_id" {
  value = module.network.vpc_id
}

output "backend_public_ip" {
  value = module.compute.backend_public_ip
}

output "rds_endpoint" {
  value = module.database.rds_endpoint
}

output "documents_bucket" {
  value = module.storage.bucket_name
}
