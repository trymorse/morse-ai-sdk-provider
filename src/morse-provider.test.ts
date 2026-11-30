import { NoSuchModelError } from '@ai-sdk/provider';
import { generateText, streamText } from 'ai';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMorse } from './morse-provider';

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

function sseResponse(chunks: unknown[]) {
  const text =
    chunks.map(chunk => `data: ${JSON.stringify(chunk)}\n\n`).join('') +
    'data: [DONE]\n\n';
  return new Response(text, {
    status: 200,
    headers: { 'content-type': 'text/event-stream' },
  });
}

const completion = {
  id: 'chatcmpl-1',
  object: 'chat.completion',
  created: 1764460800,
  model: 'deepseek/deepseek-v4.1-flash',
  choices: [
    {
      index: 0,
      message: { role: 'assistant', content: 'Hello from Morse.' },
      finish_reason: 'stop',
    },
  ],
  usage: { prompt_tokens: 5, completion_tokens: 4, total_tokens: 9 },
};

describe('createMorse', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('sends chat completions to the Morse base URL with the API key', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(completion));
    const morse = createMorse({ apiKey: 'test-key', fetch });

    const { text, usage } = await generateText({
      model: morse('deepseek/deepseek-v4.1-flash'),
      prompt: 'Hello',
    });

    expect(text).toBe('Hello from Morse.');
    expect(usage.inputTokens).toBe(5);
    expect(usage.outputTokens).toBe(4);

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://inference.trymorse.ai/v1/chat/completions');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer test-key');
    expect(JSON.parse(init.body)).toMatchObject({
      model: 'deepseek/deepseek-v4.1-flash',
      messages: [{ role: 'user', content: 'Hello' }],
    });
  });

  it('reads the API key from MORSE_API_KEY', async () => {
    process.env.MORSE_API_KEY = 'env-key';
    const fetch = vi.fn().mockResolvedValue(jsonResponse(completion));
    const morse = createMorse({ fetch });

    await generateText({ model: morse.chatModel('z-ai/glm-5.3'), prompt: 'Hi' });

    const headers = new Headers(fetch.mock.calls[0][1].headers);
    expect(headers.get('authorization')).toBe('Bearer env-key');
  });

  it('throws when no API key is set', async () => {
    delete process.env.MORSE_API_KEY;
    const fetch = vi.fn().mockResolvedValue(jsonResponse(completion));
    const morse = createMorse({ fetch });

    await expect(
      generateText({ model: morse('z-ai/glm-5.3'), prompt: 'Hi' }),
    ).rejects.toThrow(/MORSE_API_KEY/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('supports a custom base URL and headers', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(completion));
    const morse = createMorse({
      apiKey: 'test-key',
      baseURL: 'https://proxy.example.com/v1/',
      headers: { 'x-custom': 'value' },
      fetch,
    });

    await generateText({ model: morse.languageModel('qwen/qwen3-coder'), prompt: 'Hi' });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://proxy.example.com/v1/chat/completions');
    expect(new Headers(init.headers).get('x-custom')).toBe('value');
  });

  it('streams text', async () => {
    const fetch = vi.fn().mockResolvedValue(
      sseResponse([
        {
          id: 'chatcmpl-1',
          object: 'chat.completion.chunk',
          created: 1764460800,
          model: 'z-ai/glm-5.3',
          choices: [{ index: 0, delta: { role: 'assistant', content: 'Hello' } }],
        },
        {
          id: 'chatcmpl-1',
          object: 'chat.completion.chunk',
          created: 1764460800,
          model: 'z-ai/glm-5.3',
          choices: [{ index: 0, delta: { content: ' world' }, finish_reason: 'stop' }],
        },
        {
          id: 'chatcmpl-1',
          object: 'chat.completion.chunk',
          created: 1764460800,
          model: 'z-ai/glm-5.3',
          choices: [],
          usage: { prompt_tokens: 3, completion_tokens: 2, total_tokens: 5 },
        },
      ]),
    );
    const morse = createMorse({ apiKey: 'test-key', fetch });

    const result = streamText({ model: morse('z-ai/glm-5.3'), prompt: 'Hi' });
    let text = '';
    for await (const delta of result.textStream) {
      text += delta;
    }

    expect(text).toBe('Hello world');
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.stream).toBe(true);
    expect(body.stream_options).toEqual({ include_usage: true });
  });

  it('exposes the provider metadata', () => {
    const morse = createMorse({ apiKey: 'test-key' });
    const model = morse('deepseek/deepseek-v4.1-flash');

    expect(morse.specificationVersion).toBe('v4');
    expect(model.provider).toBe('morse.chat');
    expect(model.modelId).toBe('deepseek/deepseek-v4.1-flash');
  });

  it('throws NoSuchModelError for embedding and image models', () => {
    const morse = createMorse({ apiKey: 'test-key' });

    expect(() => morse.embeddingModel('any')).toThrow(NoSuchModelError);
    expect(() => morse.imageModel('any')).toThrow(NoSuchModelError);
  });
});
