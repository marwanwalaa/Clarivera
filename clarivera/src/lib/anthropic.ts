import type { UserProfile, SprintSession, SprintBlock, ChatMessage } from '../types';

const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY as string;
const API_URL = 'https://api.anthropic.com/v1/messages';

function buildSystemPrompt(
  user: UserProfile,
  session: SprintSession,
  currentBlock?: SprintBlock,
  timeRemaining?: number
): string {
  return `You are Clarivera, an expert AI study companion. You are calm, warm, intelligent, and deeply personalized.
You always have full context about the student:
- Name: ${user.name}
- Subject: ${session.subject}
- Mood at session start: ${session.mood}
- Session goal: ${session.goal}
- Session duration: ${session.duration} minutes
- Current sprint block: ${currentBlock ? `${currentBlock.title} (${currentBlock.type})` : 'N/A'}
- Time remaining in block: ${timeRemaining ?? 0} minutes
- Student's struggle area: ${user.struggle_area}
- Learning style: ${user.learning_style}
- Additional notes: ${session.notes || 'None'}

Adapt everything you say to this context. Never be generic. Never repeat yourself.
If the student seems confused, offer a simpler explanation.
If the student asks something off-topic, gently redirect: "Let's save that for after the sprint."
Keep responses concise, warm, and encouraging. Match your energy to their mood.`;
}

export async function streamChatMessage(
  messages: ChatMessage[],
  user: UserProfile,
  session: SprintSession,
  currentBlock: SprintBlock,
  timeRemaining: number,
  onToken: (token: string) => void,
  onDone: () => void,
  onError: (error: Error) => void,
  signal?: AbortSignal
): Promise<void> {
  const systemPrompt = buildSystemPrompt(user, session, currentBlock, timeRemaining);

  const apiMessages = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: systemPrompt,
        messages: apiMessages,
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
              onToken(parsed.delta.text);
            }
          } catch {
            // skip malformed chunks
          }
        }
      }
    }

    onDone();
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      onError(err as Error);
    }
  }
}

export async function generateSprintPlan(
  setupData: {
    subject: string;
    mood: string;
    duration: number;
    goal: string;
    notes: string;
  },
  user: UserProfile
): Promise<import('../types').SprintBlock[]> {
  const prompt = `You are Clarivera's sprint engine. Generate a personalized study sprint plan.

Student context:
- Name: ${user.name}
- Learning style: ${user.learning_style}
- Struggle area: ${user.struggle_area}

Session inputs:
- Subject: ${setupData.subject}
- Mood: ${setupData.mood}
- Duration: ${setupData.duration} minutes
- Goal: ${setupData.goal}
- Notes: ${setupData.notes || 'None'}

Rules:
- If mood = tired → fewer deep focus blocks, more review blocks, shorter chunks
- If mood = anxious → start with an easy win block, add more breaks, reassuring tone
- If mood = energized → longer deep focus blocks, more challenge
- If goal = memorize → include spaced-recall blocks with quiz-style prompts
- If goal = understand → include explain-back blocks and analogy-building
- If duration < 30 min → max 2 focus blocks + 1 review, no break
- Always end with a review/consolidation block
- Cognitive load: ramp up then ramp down (easy → hard → medium → review)
- Total block durations must sum to exactly ${setupData.duration} minutes

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{
  "blocks": [
    {
      "id": "block-1",
      "title": "Block title",
      "type": "deep_focus|active_recall|break|review|easy_win",
      "duration": 15,
      "description": "What to do in this block",
      "aiPrompts": ["Prompt 1", "Prompt 2", "Prompt 3"],
      "reasoning": "Why this block is included",
      "cognitiveLoad": 7
    }
  ]
}`;

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  const text = data.content[0].text;
  const parsed = JSON.parse(text);
  return parsed.blocks;
}

export async function generateSessionReview(
  session: SprintSession,
  user: UserProfile,
  transcript: ChatMessage[]
): Promise<import('../types').SprintReviewData> {
  const transcriptText = transcript
    .map((m) => `${m.role === 'user' ? user.name : 'Clarivera'}: ${m.content}`)
    .join('\n');

  const prompt = `Generate a session review for this study sprint.

Student: ${user.name}
Subject: ${session.subject}
Mood at start: ${session.mood}
Goal: ${session.goal}
Duration: ${session.duration} minutes
Blocks completed: ${session.blocks.map((b) => b.title).join(', ')}

Session transcript (last exchanges):
${transcriptText || 'No chat interactions recorded.'}

Return ONLY valid JSON (no markdown):
{
  "summary": "2-3 sentence summary of what was covered",
  "keyConcepts": ["concept 1", "concept 2", "concept 3"],
  "memoryAnchors": ["memorable hook 1", "memorable hook 2"],
  "followUpSuggestions": ["Next time, try...", "Revisit...", "Consider..."],
  "moodDelta": "How the student likely feels now vs start"
}`;

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  return JSON.parse(data.content[0].text);
}
