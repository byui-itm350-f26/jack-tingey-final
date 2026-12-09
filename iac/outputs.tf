

output "cloudwatch_log_group_name" {
  description = "Name of the created CloudWatch log group"
  value       = aws_cloudwatch_log_group.lab_logs.name
}

output "ec2_public_ip" {
  description = "Public IP address of the application server"
  value       = aws_instance.app.public_ip
}

output "ec2_public_dns" {
  description = "Public DNS name of the application server"
  value       = aws_instance.app.public_dns
}