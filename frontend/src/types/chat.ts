
export interface Conversation {
  id: number;
  user_id: number;
  title: string;
  created_at: string;
}

export interface Message {
  id: number;
  conversation_id: number;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface ChatRequest {
  conversation_id: number;
  message: string;
  provider: "gemini" | "ollama";
}

export interface ChatResponse {
  conversation_id: number;
  provider: "gemini" | "ollama";
  user_message: {
    id: number;
    content: string;
    role: "user";
  };
  ai_response: {
    id: number;
    content: string;
    role: "assistant";
  };
}

export interface ConversationCreate {
  title: string;
}
