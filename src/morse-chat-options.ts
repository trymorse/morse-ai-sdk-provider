// https://trymorse.ai/inference/models
export type MorseChatModelId =
  | 'deepseek/deepseek-v4.1-flash'
  | 'deepseek/deepseek-v4-pro'
  | 'z-ai/glm-5.3'
  | 'z-ai/glm-5.3-flash'
  | 'moonshotai/kimi-k3.1-pro'
  | 'qwen/qwen3.6-35b-a3b'
  | 'qwen/qwen3-coder'
  | 'minimax/minimax-m3'
  | 'google/gemma-4-31b-it'
  | 'meta-llama/llama-3.3-70b-instruct'
  | 'mistralai/mistral-small-3.2-24b-instruct'
  | 'openai/gpt-oss-120b'
  | 'openai/gpt-oss-20b'
  | 'deepseek-ai/deepseek-v4.1-flash-uncensored'
  | (string & {});
