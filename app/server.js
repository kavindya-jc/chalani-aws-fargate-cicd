// Import Express framework to create a simple web server
const express = require('express');
// Import AWS SDK clients for S3 and STS (to get region)
const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3');
const { STSClient, GetCallerIdentityCommand } = require('@aws-sdk/client-sts');

// Create Express application instance
const app = express();
// Port number the server will listen on 
const port = 8080;

// Configure AWS clients (uses IAM role in ECS - no credentials needed)
const s3Client = new S3Client({ region: process.env.AWS_REGION });
const stsClient = new STSClient({ region: process.env.AWS_REGION });

// Main route - shows welcome message when someone visits the root URL
app.get('/', (req, res) => {
  res.send('Hello from Node server! Chalani');
});

// Health check endpoint - used later by load balancer and monitoring
// Returns simple "OK" status when application is healthy
app.get('/health', (req, res) => {
  res.status(200).send('OK - Application is healthy!');
});

// New: AWS Region info - displays current AWS region
app.get('/region', async (req, res) => {
  try {
    const data = await stsClient.send(new GetCallerIdentityCommand({}));
    res.send(`Running in AWS Account: ${data.Account}, Region: ${process.env.AWS_REGION || 'unknown'}`);
  } catch (err) {
    res.status(500).send('Error getting region info');
  }
});

// New: List S3 Buckets - shows available S3 buckets (interacts with AWS)
app.get('/buckets', async (req, res) => {
  try {
    const data = await s3Client.send(new ListBucketsCommand({}));
    const buckets = data.Buckets.map(bucket => bucket.Name).join(', ');
    res.send(`Available S3 Buckets: ${buckets || 'None'}`);
  } catch (err) {
    res.status(500).send('Error listing buckets');
  }
});

// Start the server and listen on the specified port
app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  console.log(`Region info: http://localhost:${port}/region`);
  console.log(`S3 Buckets: http://localhost:${port}/buckets`);
});