variable "aws_region" {
  description = "AWS region for lab resources"
  type        = string
  default     = "us-east-1"
}

variable "project_prefix" {
  description = "Prefix used for created AWS resources"
  type        = string
  default     = "jack-tingey-final-1211b"
}