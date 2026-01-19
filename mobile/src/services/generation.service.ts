import api from './api';

export interface GenerateRequest {
  message: string;
  context: 'dating' | 'relationship_conflict';
  intent: 'calm' | 'flirty' | 'assertive' | 'apologetic';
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

export async function generateReplies(request: GenerateRequest): Promise<GenerateResponse> {
  const response = await api.post('/generate', request);
  return response.data;
}
