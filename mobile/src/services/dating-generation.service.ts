import api from './api';

export interface DatingGenerateRequest {
  message: string;
  platform: 'hinge' | 'bumble' | 'tinder' | 'other';
  vibe: 'playful' | 'flirty' | 'confident' | 'mysterious';
  riskLevel?: 'low' | 'medium' | 'high';
}

export interface Reply {
  id: string;
  text: string;
  tone: string;
}

export interface GenerateResponse {
  replies: Reply[];
  usageRemaining: number;
  conversationId: string;
}

export async function generateDatingReplies(request: DatingGenerateRequest): Promise<GenerateResponse> {
  const response = await api.post('/generate/dating', request);
  return response.data;
}
