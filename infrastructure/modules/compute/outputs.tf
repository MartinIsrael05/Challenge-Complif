output "backend_security_group_id" {
  value = aws_security_group.backend.id
}

output "backend_public_ip" {
  value = aws_instance.backend.public_ip
}
