# Morse Provider for the AI SDK

The [Morse](https://trymorse.ai/inference) provider for the [AI SDK](https://ai-sdk.dev/docs) gives you access to open-weight models (DeepSeek, GLM, Qwen, Kimi, Gemma, Llama, MiniMax, Mistral and more) through Morse's private, OpenAI-compatible inference API. Morse keeps no prompt and no response, and providers see Morse as the customer, not you.

## Setup

```bash
npm i morse-ai-sdk-provider
```

Get an API key from the [Morse console](https://console.trymorse.ai) and set it as an environment variable:

```bash
MORSE_API_KEY=your-api-key
```

## Provider Instance

```ts
import { morse } from 'morse-ai-sdk-provider';
```

For a customized setup, use `createMorse`:

```ts
import { createMorse } from 'morse-ai-sdk-provider';

const morse = createMorse({
  apiKey: process.env.MORSE_API_KEY ?? '',
});
```

Settings:

- `apiKey`: defaults to the `MORSE_API_KEY` environment variable.
- `baseURL`: defaults to `https://inference.trymorse.ai/v1`.
- `headers`: custom headers to include in the requests.
- `fetch`: custom fetch implementation.

## Example

```ts
import { morse } from 'morse-ai-sdk-provider';
import { generateText } from 'ai';

const { text } = await generateText({
  model: morse('deepseek/deepseek-v4.1-flash'),
  prompt: 'Write a vegetarian lasagna recipe for 4 people.',
});
```

Morse language models work with `generateText`, `streamText`, tool calling and structured output.

## Models

Any model ID from the [Morse model list](https://trymorse.ai/inference/models) works, for example:

- `deepseek/deepseek-v4.1-flash`
- `z-ai/glm-5.3`
- `moonshotai/kimi-k3.1-pro`
- `qwen/qwen3.6-35b-a3b`
- `qwen/qwen3-coder`
- `openai/gpt-oss-120b`

The full list is also available from `GET https://inference.trymorse.ai/v1/models`.

## Documentation

- [Morse inference docs](https://trymorse.ai/inference/docs)
- [AI SDK documentation](https://ai-sdk.dev/docs)
