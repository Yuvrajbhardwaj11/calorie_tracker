export function modelConfig(req) {
  if (process.env.OPENAI_API_KEY) return {
    key: process.env.OPENAI_API_KEY, url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
  };
  const token = req.headers?.['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  if (typeof token === 'string' && token) return {
    key: token, url: 'https://ai-gateway.vercel.sh/v1/chat/completions',
    model: 'openai/gpt-4o-mini',
  };
  return null;
}
