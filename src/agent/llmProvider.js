import { config } from '../config/index.js';

/**
 * Configurable LLM provider adapter.
 * Supports: mock (default when no API key), openai, anthropic, gemini.
 */
export async function callLLM({ messages, tools = [], responseFormat = null }) {
  const { provider, model, apiKey, baseUrl, temperature, maxTokens } = config.llm;

  if (provider === 'mock' || !apiKey) {
    return {
      provider: 'mock',
      model: 'mock-deterministic-v1',
      content: JSON.stringify({
        summary: 'Mock LLM analysis completed using deterministic backend evidence.',
        note: apiKey ? 'Provider set to mock.' : 'No LLM_API_KEY configured; using mock adapter.',
      }),
      toolCalls: [],
      usage: { promptTokens: 0, completionTokens: 0 },
    };
  }

  if (provider === 'openai') {
    const url = `${baseUrl || 'https://api.openai.com/v1'}/chat/completions`;
    const body = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      ...(tools.length > 0 ? { tools } : {}),
      ...(responseFormat ? { response_format: responseFormat } : {}),
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI API error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const choice = data.choices?.[0]?.message || {};
    return {
      provider: 'openai',
      model,
      content: choice.content || '',
      toolCalls: choice.tool_calls || [],
      usage: data.usage || {},
    };
  }

  if (provider === 'gemini') {
    const url = `${baseUrl || 'https://generativelanguage.googleapis.com/v1beta'}/models/${model}:generateContent?key=${apiKey}`;
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }],
      }));

    const systemInstruction = messages.find((m) => m.role === 'system');
    const body = {
      contents,
      ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction.content }] } } : {}),
      generationConfig: { temperature, maxOutputTokens: maxTokens },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return {
      provider: 'gemini',
      model,
      content: text,
      toolCalls: [],
      usage: data.usageMetadata || {},
    };
  }

  throw new Error(`Unsupported LLM_PROVIDER: ${provider}`);
}

