resource "random_id" "bucket_suffix" {
  byte_length = 4
}

resource "aws_s3_bucket" "lab_bucket" {
  bucket = "${var.project_prefix}-${random_id.bucket_suffix.hex}"

  tags = {
    Name      = "${var.project_prefix}-bucket"
    ManagedBy = "Terraform"
  }
}

resource "aws_cloudwatch_log_group" "lab_logs" {
  name              = "/aws/terraform/${var.project_prefix}"
  retention_in_days = 1

  tags = {
    ManagedBy = "Terraform"
  }
}

