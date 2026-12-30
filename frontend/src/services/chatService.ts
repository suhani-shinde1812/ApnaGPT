
import api from "./api";

import type {
  Conversation,
  Message,
  ConversationCreate,
  ChatRequest,
  ChatResponse,
} from "../types/chat";

// Create a new conversation.
export const createConversation = async (
  title: string
): Promise<Conversation> => {
  const response = await api.post<Conversation>(
    "/conversations/",
    { title } satisfies ConversationCreate
  );

  return response.data;
};

// Get all conversations of the logged-in user.
export const getMyConversations = async (): Promise<Conversation[]> => {
  const response = await api.get<Conversation[]>("/conversations/my");
  return response.data;
};

// Get messages of a particular conversation.
export const getConversationMessages = async (
  conversationId: number
): Promise<Message[]> => {
  const response = await api.get<Message[]>(
    `/conversations/${conversationId}/messages`
  );

  return response.data;
};

// Send a message to Gemini or Ollama.
export const sendChatMessage = async (
  conversationId: number,
  message: string,
  provider: "gemini" | "ollama"
): Promise<ChatResponse> => {
  const requestData: ChatRequest = {
    conversation_id: conversationId,
    message,
    provider,
  };

  const response = await api.post<ChatResponse>("/chat/message", requestData);
  return response.data;
};

// Delete a conversation.
export const deleteConversation = async (
  conversationId: number
): Promise<void> => {
  await api.delete(`/conversations/${conversationId}`);
}

// Response received after uploading a file.
export interface FileUploadResponse {
  message: string;
  filename: string;
  stored_filename: string;
  content_type: string;
  size: number;
}

// Response received after extracting document text.
export interface DocumentExtractionResponse {
  message: string;
  filename: string;
  character_count: number;
  extracted_text: string;
}

// Response received after analyzing an image.
export interface ImageAnalysisResponse {
  message: string;
  filename: string;
  question: string;
  provider: string;
  ai_response: string;
}

// Upload a file using multipart/form-data.
export const uploadFile = async (file: File): Promise<FileUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<FileUploadResponse>(
    "/files/upload",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return response.data;
};

// Extract text from PDF, DOCX or XLSX.
export const extractFileContent = async (
  storedFilename: string
): Promise<DocumentExtractionResponse> => {
  const response = await api.post<DocumentExtractionResponse>(
    `/files/extract/${encodeURIComponent(storedFilename)}`
  );

  return response.data;
};

// Analyze an uploaded image using Gemini.
export const analyzeUploadedImage = async (
  storedFilename: string,
  question: string
): Promise<ImageAnalysisResponse> => {
  const response = await api.post<ImageAnalysisResponse>(
    `/files/analyze-image/${encodeURIComponent(storedFilename)}`,
    null,
    { params: { question } }
  );

  return response.data;
};

// Download an uploaded file.
export const downloadUploadedFile = async (
  storedFilename: string,
  originalFilename?: string
): Promise<void> => {
  const response = await api.get(
    `/files/download/${encodeURIComponent(storedFilename)}`,
    {
      responseType: "blob",
    }
  );

  const blobUrl = window.URL.createObjectURL(response.data);

  const downloadLink = document.createElement("a");
  downloadLink.href = blobUrl;
  downloadLink.download = originalFilename || storedFilename;

  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);

  window.URL.revokeObjectURL(blobUrl);
};
