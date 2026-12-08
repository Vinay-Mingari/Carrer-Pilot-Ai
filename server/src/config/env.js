import 'dotenv/config';

const csv = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientUrls: csv(process.env.CLIENT_URLS),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'careerpilot-local-development-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  ollamaChatModel: process.env.OLLAMA_CHAT_MODEL || 'llama3.1:8b',
  ollamaEmbedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
  redisUrl: process.env.UPSTASH_REDIS_URL || '',
  seedSampleData: process.env.SEED_SAMPLE_DATA === 'true',
  enableLiveDiscovery: process.env.ENABLE_LIVE_DISCOVERY !== 'false',
  nodeEnv: process.env.NODE_ENV || 'development'
};
