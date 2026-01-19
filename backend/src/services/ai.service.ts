import OpenAI from 'openai';
import { config } from '../config/environment';
import logger from '../utils/logger';

const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY,
  baseURL: config.OPENAI_BASE_URL,
});

export type Context = 'dating' | 'relationship_conflict';
export type Intent = 'calm' | 'flirty' | 'assertive' | 'apologetic';
export type ToneLevel = 'safe' | 'balanced' | 'bold';

// Dating-specific types
export type DatingPlatform = 'hinge' | 'bumble' | 'tinder' | 'other';
export type DatingVibe = 'playful' | 'flirty' | 'confident' | 'mysterious';
export type RiskLevel = 'low' | 'medium' | 'high';

// Conflict-specific types
export type ConflictOutcome = 'calm' | 'set_boundary' | 'apologize' | 'clarify';
export type ToneStrength = 'soft' | 'neutral' | 'firm';

interface Reply {
  text: string;
  tone: string;
}

// Sanitize reply text
function sanitizeReply(text: string): string {
  // Remove common emojis
  let sanitized = text.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '');
  
  // Remove quotes if wrapped
  sanitized = sanitized.replace(/^["']|["']$/g, '');
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  // Enforce max 3 sentences
  const sentences = sanitized.match(/[^.!?]+[.!?]+/g) || [sanitized];
  if (sentences.length > 3) {
    sanitized = sentences.slice(0, 3).join('').trim();
  }
  
  return sanitized;
}

// Assign tones deterministically
function assignTones(replies: any[], mode: 'general' | 'dating' | 'conflict'): Reply[] {
  const toneMap = {
    'general': ['safe', 'balanced', 'bold'],
    'dating': ['safe', 'balanced', 'bold'],
    'conflict': ['soft', 'neutral', 'firm']
  };
  
  const tones = toneMap[mode];
  
  return replies.slice(0, 3).map((reply, index) => ({
    text: sanitizeReply(reply.text || ''),
    tone: tones[index] || tones[0]
  }));
}

function buildSystemPrompt(context: Context, intent: Intent, toneLevel: ToneLevel = 'balanced'): string {
  const relationshipTypeMap: Record<Context, string> = {
    'dating': 'Dating/Romance',
    'relationship_conflict': 'Relationship Conflict'
  };
  
  const intentMap: Record<Intent, string> = {
    'calm': 'De-escalate and show understanding',
    'flirty': 'Be playful and charming',
    'assertive': 'Set clear boundaries confidently',
    'apologetic': 'Take accountability and reconcile'
  };
  
  return `You are an expert social communication coach.

Your task:
Generate text replies that sound fully human, emotionally intelligent, and context-aware.

Rules:
- Never sound robotic
- Never over-explain
- Never mention AI
- Use natural texting language
- NO emojis
- Replies must feel believable and emotionally safe

Relationship type: ${relationshipTypeMap[context]}
User intent: ${intentMap[intent]}
Tone level: ${toneLevel.toUpperCase()}

Output requirements:
- Exactly 3 reply options
- 1-3 sentences max per reply
- No explanations or meta-commentary
- Vary the directness across options

You MUST respond in this exact JSON format:

{
  "replies": [
    { "text": "first reply here", "tone": "safe" },
    { "text": "second reply here", "tone": "balanced" },
    { "text": "third reply here", "tone": "bold" }
  ]
}

Do not include any other text outside this JSON structure.`;
}

function buildDatingPrompt(
  platform: DatingPlatform,
  vibe: DatingVibe,
  riskLevel: RiskLevel
): string {
  const platformMap: Record<DatingPlatform, string> = {
    'hinge': 'Hinge',
    'bumble': 'Bumble',
    'tinder': 'Tinder',
    'other': 'Dating App'
  };
  
  const vibeMap: Record<DatingVibe, string> = {
    'playful': 'Playful',
    'flirty': 'Flirty',
    'confident': 'Confident',
    'mysterious': 'Mysterious'
  };
  
  return `You are a dating communication expert.

Goal: Craft replies that increase attraction while remaining respectful and natural.

Constraints:
- Must feel spontaneous, not rehearsed
- Avoid clichés and over-compliments
- Match conversational energy
- NO emojis

Platform: ${platformMap[platform]}
Vibe: ${vibeMap[vibe]}
Risk level: ${riskLevel.toUpperCase()}

Risk guidelines:
- LOW: Safe, friendly, low chance of misinterpretation
- MEDIUM: Balanced with slight edge
- HIGH: Bold and confident (but still respectful)

You MUST respond in this exact JSON format:

{
  "replies": [
    { "text": "first reply here", "tone": "safe" },
    { "text": "second reply here", "tone": "balanced" },
    { "text": "third reply here", "tone": "bold" }
  ]
}

Each reply: 1-2 sentences max. Vary directness across options. Do not include any other text.`;
}

export async function generateReplies(
  input: string,
  context: Context,
  intent: Intent,
  toneLevel: ToneLevel = 'balanced'
): Promise<Reply[]> {
  const systemPrompt = buildSystemPrompt(context, intent, toneLevel);
  
  logger.info('Generating AI replies', { context, intent, toneLevel });
  
  // Try with normal temperature first
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input }
      ],
      temperature: 0.6,
      max_tokens: 180,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }
    
    const parsed = JSON.parse(content);
    
    if (!parsed.replies || !Array.isArray(parsed.replies) || parsed.replies.length === 0) {
      throw new Error('Invalid response format from OpenAI');
    }
    
    // Sanitize and assign tones deterministically
    const replies = assignTones(parsed.replies, 'general');
    
    logger.info('Successfully generated AI replies', { count: replies.length });
    
    return replies;
  } catch (error) {
    // Retry with lower temperature for stability
    logger.warn('First attempt failed, retrying with lower temperature', { error });
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: input }
        ],
        temperature: 0.4,
        max_tokens: 180,
        response_format: { type: 'json_object' }
      });
      
      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No content in OpenAI response');
      }
      
      const parsed = JSON.parse(content);
      const replies = assignTones(parsed.replies, 'general');
      
      logger.info('Successfully generated AI replies on retry');
      
      return replies;
    } catch (retryError) {
      logger.error('Error generating AI replies after retry:', retryError);
      throw retryError;
    }
  }
}

export async function generateDatingReplies(
  input: string,
  platform: DatingPlatform,
  vibe: DatingVibe,
  riskLevel: RiskLevel = 'medium'
): Promise<Reply[]> {
  const systemPrompt = buildDatingPrompt(platform, vibe, riskLevel);
  
  logger.info('Generating dating-focused replies', { platform, vibe, riskLevel });
  
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input }
      ],
      temperature: 0.6,
      max_tokens: 150,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }
    
    const parsed = JSON.parse(content);
    
    if (!parsed.replies || !Array.isArray(parsed.replies) || parsed.replies.length === 0) {
      throw new Error('Invalid response format from OpenAI');
    }
    
    const replies = assignTones(parsed.replies, 'dating');
    
    logger.info('Successfully generated dating replies', { count: replies.length });
    
    return replies;
  } catch (error) {
    logger.warn('First attempt failed, retrying with lower temperature', { error });
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: input }
        ],
        temperature: 0.4,
        max_tokens: 150,
        response_format: { type: 'json_object' }
      });
      
      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No content in OpenAI response');
      }
      
      const parsed = JSON.parse(content);
      const replies = assignTones(parsed.replies, 'dating');
      
      logger.info('Successfully generated dating replies on retry');
      
      return replies;
    } catch (retryError) {
      logger.error('Error generating dating replies after retry:', retryError);
      throw retryError;
    }
  }
}

function buildConflictPrompt(
  outcome: ConflictOutcome,
  toneStrength: ToneStrength
): string {
  const outcomeMap: Record<ConflictOutcome, string> = {
    'calm': 'Reduce emotional intensity and de-escalate',
    'set_boundary': 'Clearly establish a boundary while remaining respectful',
    'apologize': 'Take accountability and offer genuine reconciliation',
    'clarify': 'Clear up misunderstanding without being defensive'
  };
  
  return `You are a relationship conflict mediator.

Goal: Reduce emotional intensity and move toward resolution.

Rules:
- Do not invalidate emotions
- Do not sound defensive
- Do not escalate or blame
- Sound genuinely caring and human
- Avoid therapy-speak
- NO emojis

Desired outcome: ${outcomeMap[outcome]}
Tone strength: ${toneStrength.toUpperCase()}

Tone guidelines:
- SOFT: Gentle, empathetic, prioritizing emotional safety
- NEUTRAL: Balanced between understanding and clarity
- FIRM: Clear and direct while still respectful

You MUST respond in this exact JSON format:

{
  "replies": [
    { "text": "first reply here", "tone": "soft" },
    { "text": "second reply here", "tone": "neutral" },
    { "text": "third reply here", "tone": "firm" }
  ]
}

Each reply: Max 3 sentences. Focus on moving forward. Do not include any other text.`;
}

export async function generateConflictReplies(
  input: string,
  outcome: ConflictOutcome,
  toneStrength: ToneStrength = 'neutral'
): Promise<Reply[]> {
  const systemPrompt = buildConflictPrompt(outcome, toneStrength);
  
  logger.info('Generating conflict mediation replies', { outcome, toneStrength });
  
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input }
      ],
      temperature: 0.6,
      max_tokens: 200,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content in OpenAI response');
    }
    
    const parsed = JSON.parse(content);
    
    if (!parsed.replies || !Array.isArray(parsed.replies) || parsed.replies.length === 0) {
      throw new Error('Invalid response format from OpenAI');
    }
    
    const replies = assignTones(parsed.replies, 'conflict');
    
    logger.info('Successfully generated conflict mediation replies', { count: replies.length });
    
    return replies;
  } catch (error) {
    logger.warn('First attempt failed, retrying with lower temperature', { error });
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: input }
        ],
        temperature: 0.4,
        max_tokens: 200,
        response_format: { type: 'json_object' }
      });
      
      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No content in OpenAI response');
      }
      
      const parsed = JSON.parse(content);
      const replies = assignTones(parsed.replies, 'conflict');
      
      logger.info('Successfully generated conflict mediation replies on retry');
      
      return replies;
    } catch (retryError) {
      logger.error('Error generating conflict replies after retry:', retryError);
      throw retryError;
    }
  }
}
