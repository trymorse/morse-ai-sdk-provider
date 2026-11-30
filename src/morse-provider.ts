import { OpenAICompatibleChatLanguageModel } from '@ai-sdk/openai-compatible';
import {
  NoSuchModelError,
  type LanguageModelV4,
  type ProviderV4,
} from '@ai-sdk/provider';
import {
  loadApiKey,
  withoutTrailingSlash,
  withUserAgentSuffix,
  type FetchFunction,
} from '@ai-sdk/provider-utils';
import type { MorseChatModelId } from './morse-chat-options';
import { VERSION } from './version';

export interface MorseProviderSettings {
  /**
   * Morse API key. Defaults to the `MORSE_API_KEY` environment variable.
   */
  apiKey?: string;
  /**
   * Base URL for the API calls. Defaults to `https://inference.trymorse.ai/v1`.
   */
  baseURL?: string;
  /**
   * Custom headers to include in the requests.
   */
  headers?: Record<string, string>;
  /**
   * Custom fetch implementation. You can use it as a middleware to intercept requests,
   * or to provide a custom fetch implementation for e.g. testing.
   */
  fetch?: FetchFunction;
}

export interface MorseProvider extends ProviderV4 {
  /**
   * Creates a model for text generation.
   */
  (modelId: MorseChatModelId): LanguageModelV4;

  /**
   * Creates a chat model for text generation.
   */
  chatModel(modelId: MorseChatModelId): LanguageModelV4;

  /**
   * Creates a chat model for text generation.
   */
  languageModel(modelId: MorseChatModelId): LanguageModelV4;
}

export function createMorse(options: MorseProviderSettings = {}): MorseProvider {
  const baseURL = withoutTrailingSlash(
    options.baseURL ?? 'https://inference.trymorse.ai/v1',
  );
  const getHeaders = () =>
    withUserAgentSuffix(
      {
        Authorization: `Bearer ${loadApiKey({
          apiKey: options.apiKey,
          environmentVariableName: 'MORSE_API_KEY',
          description: 'Morse',
        })}`,
        ...options.headers,
      },
      `morse-ai-sdk-provider/${VERSION}`,
    );

  const createChatModel = (modelId: MorseChatModelId) =>
    new OpenAICompatibleChatLanguageModel(modelId, {
      provider: 'morse.chat',
      url: ({ path }) => `${baseURL}${path}`,
      headers: getHeaders,
      fetch: options.fetch,
      includeUsage: true,
      supportsStructuredOutputs: true,
    });

  const provider = (modelId: MorseChatModelId) => createChatModel(modelId);

  provider.specificationVersion = 'v4' as const;
  provider.languageModel = createChatModel;
  provider.chatModel = createChatModel;

  provider.embeddingModel = (modelId: string) => {
    throw new NoSuchModelError({ modelId, modelType: 'embeddingModel' });
  };
  provider.imageModel = (modelId: string) => {
    throw new NoSuchModelError({ modelId, modelType: 'imageModel' });
  };

  return provider as MorseProvider;
}

export const morse = createMorse();
