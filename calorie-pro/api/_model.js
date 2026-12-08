export function modelConfig() {
  if (process.env.OPENAI_API_KEY) return {
    key: process.env.OPENAI_API_KEY, url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
  };
  if (process.env.VERCEL_OIDC_TOKEN) return {
    key: process.env.VERCEL_OIDC_TOKEN, url: 'https://ai-gateway.vercel.sh/v1/chat/completions',
    model: 'openai/gpt-4o-mini',
  };
  return null;
}
