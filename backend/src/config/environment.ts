import { config as dotenvConfig } from 'dotenv';

dotenvConfig();

export const config = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',
  
  // Redis
  REDIS_URL: process.env.REDIS_URL || '',
  
  // OpenAI
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  
  // Payments
  REVENUECAT_API_KEY: process.env.REVENUECAT_API_KEY || '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
  
  // App
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || '',
  
  // CORS
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:8081'],
};

// Validate required environment variables
const requiredVars = ['DATABASE_URL', 'JWT_SECRET', 'OPENAI_API_KEY'];

if (config.NODE_ENV === 'production') {
  requiredVars.push('REDIS_URL', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET');
}

for (const varName of requiredVars) {
  if (!config[varName as keyof typeof config]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
}
