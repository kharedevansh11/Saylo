import api from './api';

export interface ConflictGenerateRequest {
  message: string;
  outcome: 'calm' | 'set_boundary' | 'apologize' | 'clarify';
  toneStrength?: 'soft' | 'neutral' | 'firm';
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

export async function generateConflictReplies(request: ConflictGenerateRequest): Promise<GenerateResponse> {
  const response = await api.post('/generate/conflict', request);
  return response.data;
}
