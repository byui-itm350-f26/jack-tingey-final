variable "aws_region" {
  description = "AWS region for lab resources"
  type        = string
  default     = "us-west-2"
}

variable "project_prefix" {
  description = "Prefix used for created AWS resources"
  type        = string
  default     = "jack-tingey"
}