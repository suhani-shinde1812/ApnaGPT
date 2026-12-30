
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Plus,
  MessageSquare,
  Search,
  Settings,
  PanelLeftClose,
  Sparkles,
  Send,
  Paperclip,
  Bot,
  LogOut,
  LoaderCircle,
  Trash2,
  File,
  X,
} from "lucide-react";

import api from "../services/api";

import {
  createConversation,
  getMyConversations,
  getConversationMessages,
  sendChatMessage,
  deleteConversation,
  uploadFile,
  extractFileContent,
  analyzeUploadedImage,
  downloadUploadedFile,
} from "../services/chatService";

import type {
  Conversation,
  Message,
} from "../types/chat";

import "./Dashboard.css";

type Provider = "gemini" | "ollama";

type MessageAttachment = {
  filename: string;
  storedFilename?: string;
  messageText: string;
};

// Read attachment details from current and previously saved chat messages.
// New messages include the server filename required by the secure download API.
const getMessageAttachment = (content: string): MessageAttachment | null => {
  const match = content.match(
    /(?:📎 Attached:|Attached document:|Attached image:)\s*([^\r\n]+)/i
  );

  if (!match || match.index === undefined) return null;

  const attachmentLine = match[1].trim();
  const storedMatch = attachmentLine.match(
    /^(.*?)\s+\[stored-filename:([a-f0-9]+\.(?:pdf|docx|xlsx|jpg|jpeg|png|webp))\]$/i
  );

  return {
    filename: storedMatch ? storedMatch[1].trim() : attachmentLine,
    storedFilename: storedMatch?.[2],
    messageText: content.slice(0, match.index).trim(),
  };
};

function Dashboard() {
  const navigate = useNavigate();

  // References
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // State variables
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] =
    useState<number | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [provider, setProvider] = useState<Provider>("gemini");

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [userName, setUserName] = useState("Your Account");

  // Filter conversations based on search.
  const filteredConversations = conversations.filter((conversation) =>
    conversation.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase().trim())
  );

  // Logout current user.
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    navigate("/login", { replace: true });
  };

  // Load authenticated user and saved conversations.
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [userResponse, conversationData] = await Promise.all([
          api.get("/auth/me"),
          getMyConversations(),
        ]);

        setUserName(userResponse.data.name);
        setConversations(conversationData);
      } catch (err) {
        console.error("Dashboard loading failed:", err);
        setError("Unable to load your conversations. Please refresh.");
      } finally {
        setLoadingConversations(false);
      }
    };

    loadDashboard();
  }, []);

  // Automatically scroll to the latest chat message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, sending, loadingMessages]);

  // Reset selected file and file input.
  const clearSelectedFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle file selection.
  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Please select a PDF, DOCX, XLSX, JPG, PNG or WEBP file."
      );
      event.target.value = "";
      return;
    }

    // Maximum file size: 10 MB.
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setError("");
  };

  // Create a new conversation.
  const handleNewChat = () => {
    if (sending) return;

    setActiveConversationId(null);
    setMessages([]);
    setMessage("");
    setError("");
    clearSelectedFile();
  };

  // Open an existing conversation and load its messages.
  const handleSelectConversation = async (conversationId: number) => {
    if (sending) return;

    setActiveConversationId(conversationId);
    setMessages([]);
    setMessage("");
    setError("");
    clearSelectedFile();
    setLoadingMessages(true);

    try {
      const history = await getConversationMessages(conversationId);
      setMessages(history);
    } catch (err) {
      console.error("Message history loading failed:", err);
      setError("Unable to load this conversation.");
    } finally {
      setLoadingMessages(false);
    }
  };

  // Delete a conversation.
  const handleDeleteConversation = async (conversationId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteConversation(conversationId);

      setConversations((previous) =>
        previous.filter(
          (conversation) => conversation.id !== conversationId
        )
      );

      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
        setMessage("");
        clearSelectedFile();
      }
    } catch (err) {
      console.error("Conversation deletion failed:", err);
      setError(
        "Unable to delete the conversation. Please try again."
      );
    }
  };

  // Download an attachment from the authenticated user's upload folder.
  const handleDownloadAttachment = async (attachment: MessageAttachment) => {
    if (!attachment.storedFilename) {
      setError(
        "This attachment was saved before file downloads were enabled. Please upload it again to download it from chat history."
      );
      return;
    }

    try {
      setError("");
      await downloadUploadedFile(
        attachment.storedFilename,
        attachment.filename
      );
    } catch (downloadError) {
      console.error("Attachment download failed:", downloadError);
      setError(
        "Unable to download this attachment. It may have been removed from the server."
      );
    }
  };

  // Upload an attachment (when selected), then send its content with the question.
  const handleSend = async () => {
    const typedMessage = message.trim();
    const trimmedMessage = typedMessage || (selectedFile
      ? "Please analyze the attached file and summarize its contents."
      : "");

    if (!trimmedMessage || sending || loadingMessages) return;

    const fileToSend = selectedFile;
    setSending(true);
    setError("");
    setMessage("");

    const temporaryId = -Date.now();
    let visibleUserContent = fileToSend
      ? `${trimmedMessage}\n\n📎 Attached: ${fileToSend.name}`
      : trimmedMessage;

    const optimisticMessage: Message = {
      id: temporaryId,
      conversation_id: activeConversationId ?? 0,
      role: "user",
      content: visibleUserContent,
      created_at: new Date().toISOString(),
    };

    setMessages((previous) => [...previous, optimisticMessage]);

    let conversationId = activeConversationId;

    try {
      // Create a conversation automatically for the first message.
      if (conversationId === null) {
        const titleSource = trimmedMessage || fileToSend?.name || "New chat";
        const newConversation = await createConversation(
          titleSource.slice(0, 50)
        );

        conversationId = newConversation.id;
        setActiveConversationId(conversationId);
        setConversations((previous) => [newConversation, ...previous]);
      }

      let promptForAI = trimmedMessage;

      // If a file is selected, upload it and obtain usable context.
      if (fileToSend) {
        const uploaded = await uploadFile(fileToSend);

        // Store both the display name and server-generated name in chat history.
        // The server-generated name is needed to download the file later.
        visibleUserContent = `${trimmedMessage}\n\n📎 Attached: ${uploaded.filename} [stored-filename:${uploaded.stored_filename}]`;

        const isImage = fileToSend.type.startsWith("image/");

        if (isImage) {
          const imageResult = await analyzeUploadedImage(
            uploaded.stored_filename,
            trimmedMessage
          );

          promptForAI = `${trimmedMessage}\n\nAttached image: ${uploaded.filename}\n\nImage analysis from Gemini:\n${imageResult.ai_response}`;
        } else {
          const documentResult = await extractFileContent(
            uploaded.stored_filename
          );

          if (!documentResult.extracted_text.trim()) {
            throw new Error(
              "No readable text was found in this document. It may be scanned or empty."
            );
          }

          promptForAI = `${trimmedMessage}\n\nAttached document: ${uploaded.filename}\n\nDocument content:\n${documentResult.extracted_text}`;
        }

        clearSelectedFile();
      }

      // Send the question and extracted file context to the selected AI provider.
      const response = await sendChatMessage(
        conversationId,
        promptForAI,
        provider
      );

      const currentTime = new Date().toISOString();

      const userMessage: Message = {
        id: response.user_message.id,
        conversation_id: conversationId,
        role: "user",
        // Keep the visible chat concise; the backend stores the AI context too.
        content: visibleUserContent,
        created_at: currentTime,
      };

      const assistantMessage: Message = {
        id: response.ai_response.id,
        conversation_id: conversationId,
        role: "assistant",
        content: response.ai_response.content,
        created_at: currentTime,
      };

      setMessages((previous) => [
        ...previous.map((msg) =>
          msg.id === temporaryId ? userMessage : msg
        ),
        assistantMessage,
      ]);
    } catch (err: unknown) {
      console.error("Message or file processing failed:", err);

      const requestError = err as {
        message?: string;
        response?: { status?: number; data?: { detail?: unknown } };
        request?: unknown;
      };

      const status = requestError.response?.status;
      const detail = requestError.response?.data?.detail;

const detailMessage =
  typeof detail === "string"
    ? detail
    : detail
      ? JSON.stringify(detail)
      : "Something went wrong. Please try again.";

      if (requestError.message && !status && !requestError.request) {
        setError(requestError.message);
      } else if (status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (status === 404) {
        setError("Conversation or uploaded file not found. Please try again.");
      } else if (status === 413) {
        setError("The selected file is too large. Maximum size is 10 MB.");
      } else if (status === 422) {
        setError(`Upload validation failed: ${detailMessage}`);
      } else if (status === 415 || status === 400) {
        setError(detailMessage);
      } else if (status === 502) {
        setError("The AI provider or image analysis service is temporarily unavailable. Please try again.");
      } else if (status === 503) {
        setError("The service is temporarily unavailable. Please try again.");
      } else if (requestError.request && !requestError.response) {
        setError("Cannot connect to the server. Please check your connection.");
      } else {
        setError(detailMessage);
      }

      setMessage(trimmedMessage);

      if (conversationId !== null) {
        try {
          const history = await getConversationMessages(conversationId);
          setMessages(history);
        } catch (historyError) {
          console.error("Unable to refresh conversation history:", historyError);
          setMessages((previous) =>
            previous.filter((msg) => msg.id !== temporaryId)
          );
        }
      } else {
        setMessages((previous) =>
          previous.filter((msg) => msg.id !== temporaryId)
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Sparkles size={21} />
            </div>

            <span>ApnaGPT</span>
          </div>

          <button
            className="icon-button"
            aria-label="Sidebar controls"
            type="button"
          >
            <PanelLeftClose size={19} />
          </button>
        </div>

        {/* NEW CHAT */}
        <button
          className="new-chat-button"
          onClick={handleNewChat}
          disabled={sending}
          type="button"
        >
          <Plus size={19} />
          <span>New Chat</span>
        </button>

        {/* SEARCH */}
        <div className="sidebar-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
          />
        </div>

        {/* WORKSPACE NAVIGATION */}
        <div className="sidebar-section">
          <p className="section-title">YOUR WORKSPACE</p>

          <button className="nav-item active" type="button">
            <MessageSquare size={18} />
            <span>Chats</span>
          </button>

          <button className="nav-item" type="button">
            <Bot size={18} />
            <span>AI Assistants</span>
          </button>
        </div>

        {/* RECENT CONVERSATIONS */}
        <div className="conversation-section">
          <p className="section-title">
            RECENT CONVERSATIONS
          </p>

          {loadingConversations ? (
            <p className="section-title">
              Loading conversations...
            </p>
          ) : filteredConversations.length === 0 ? (
            <p className="section-title">
              {searchQuery.trim()
                ? "No matching conversations"
                : "No conversations yet"}
            </p>
          ) : (
            filteredConversations.map((conversation) => (
              <div
                className="conversation-item-wrapper"
                key={conversation.id}
              >
                <button
                  className={`conversation-item ${
                    activeConversationId === conversation.id
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    handleSelectConversation(conversation.id)
                  }
                  disabled={sending}
                  title={conversation.title}
                  type="button"
                >
                  <MessageSquare size={16} />
                  <span>{conversation.title}</span>
                </button>

                {/* DELETE CONVERSATION */}
                <button
                  className="delete-conversation-button"
                  title="Delete conversation"
                  aria-label={`Delete ${conversation.title}`}
                  disabled={sending}
                  onClick={() =>
                    handleDeleteConversation(conversation.id)
                  }
                  type="button"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          <button className="nav-item" type="button">
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <button
            className="nav-item logout-button"
            onClick={handleLogout}
            type="button"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          {/* USER PROFILE */}
          <div className="profile-card">
            <div className="avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{userName}</strong>
              <span>Personal Workspace</span>
            </div>

            <button
              className="icon-button"
              aria-label="Profile settings"
              type="button"
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="top-header">
          <div className="header-title">
            <span className="workspace-label">
              PERSONAL WORKSPACE
            </span>

            <h2>ApnaGPT Assistant</h2>
            <p>Your intelligent AI workspace</p>
          </div>

          <div className="provider-wrapper">
            <span className="provider-label">AI MODEL</span>

            <select
              className="model-selector"
              value={provider}
              onChange={(event) =>
                setProvider(event.target.value as Provider)
              }
              disabled={sending}
              aria-label="Select AI provider"
            >
              <option value="gemini">Gemini 2.5 Flash</option>
              <option value="ollama">Ollama - Llama 3.2</option>
            </select>
          </div>
        </header>

        {/* CHAT AREA */}
        <section className="chat-area">

          {messages.length === 0 && !loadingMessages ? (
            <div className="welcome-section">

              <div className="welcome-icon">
                <Sparkles size={30} />
              </div>

              <h1>What can I help you with?</h1>

              <p>
                Your personal AI workspace. Ask questions, explore ideas,
                and get things done.
              </p>

              {/* SUGGESTIONS */}
              <div className="suggestion-grid">

                <button
                  className="suggestion-card"
                  onClick={() =>
                    setMessage("Teach me something new today.")
                  }
                  type="button"
                >
                  <Bot size={20} />
                  <strong>Learn something new</strong>
                  <span>Understand any topic easily</span>
                </button>

                <button
                  className="suggestion-card"
                  onClick={() =>
                    setMessage("Help me write professional content.")
                  }
                  type="button"
                >
                  <MessageSquare size={20} />
                  <strong>Write something</strong>
                  <span>Create content and documents</span>
                </button>

                <button
                  className="suggestion-card"
                  onClick={() =>
                    setMessage("Give me some creative project ideas.")
                  }
                  type="button"
                >
                  <Sparkles size={20} />
                  <strong>Generate ideas</strong>
                  <span>Explore creative possibilities</span>
                </button>

                <button
                  className="suggestion-card"
                  onClick={() =>
                    setMessage("Help me analyze some information.")
                  }
                  type="button"
                >
                  <Search size={20} />
                  <strong>Analyze information</strong>
                  <span>Understand complex information</span>
                </button>

              </div>
            </div>
          ) : (
            <div className="messages-container">

              {loadingMessages ? (
                <p>Loading messages...</p>
              ) : (
                messages.map((chatMessage) => (
                  <div
                    key={chatMessage.id}
                    className={`message-row ${
                      chatMessage.role === "user"
                        ? "user-message-row"
                        : "assistant-message-row"
                    }`}
                  >
                    {chatMessage.role === "assistant" && (
                      <div className="message-avatar assistant-avatar">
                        <Sparkles size={17} />
                      </div>
                    )}

                    <div
                      className={`message-bubble ${
                        chatMessage.role === "user"
                          ? "user-message"
                          : "assistant-message"
                      }`}
                    >
                      <div className="message-author">
                        {chatMessage.role === "user"
                          ? "You"
                          : "ApnaGPT"}
                      </div>

                      {chatMessage.role === "assistant" ? (
                        <div className="markdown-content">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {chatMessage.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        (() => {
                          const attachment = getMessageAttachment(chatMessage.content);

                          return (
                            <div className="message-text">
                              <div>
                                {attachment
                                  ? attachment.messageText || "Please analyze the attached file and summarize its contents."
                                  : chatMessage.content}
                              </div>

                              {attachment && (
                                <button
                                  type="button"
                                  className="chat-attachment-card"
                                  onClick={() => handleDownloadAttachment(attachment)}
                                  disabled={!attachment.storedFilename}
                                  title={
                                    attachment.storedFilename
                                      ? `Download ${attachment.filename}`
                                      : "This older attachment cannot be downloaded. Upload it again."
                                  }
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    marginTop: "12px",
                                    padding: "10px 12px",
                                    border: "1px solid rgba(255,255,255,0.25)",
                                    borderRadius: "10px",
                                    background: "rgba(255,255,255,0.12)",
                                    color: "inherit",
                                    maxWidth: "280px",
                                    width: "100%",
                                    textAlign: "left",
                                    cursor: attachment.storedFilename ? "pointer" : "not-allowed",
                                    opacity: attachment.storedFilename ? 1 : 0.65,
                                  }}
                                >
                                  <File size={21} />
                                  <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "3px" }}>
                                    <strong
                                      title={attachment.filename}
                                      style={{
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                        fontSize: "13px",
                                      }}
                                    >
                                      {attachment.filename}
                                    </strong>
                                    <small style={{ opacity: 0.8, fontSize: "11px" }}>
                                      {attachment.storedFilename
                                        ? "Click to download"
                                        : "Older attachment — upload again"}
                                    </small>
                                  </div>
                                </button>
                              )}
                            </div>
                          );
                        })()
                      )}
                    </div>

                    {chatMessage.role === "user" && (
                      <div className="message-avatar user-avatar">
                        {userName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* AI LOADING INDICATOR */}
              {sending && (
                <div className="typing-row">
                  <div className="message-avatar assistant-avatar">
                    <Sparkles size={17} />
                  </div>

                  <div className="typing-bubble">
                    <span className="typing-label">
                      ApnaGPT is thinking
                    </span>

                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}

              {/* AUTO SCROLL REFERENCE */}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <p
              role="alert"
              style={{
                color: "#e57373",
                textAlign: "center",
                padding: "8px",
              }}
            >
              {error}
            </p>
          )}

          {/* MESSAGE COMPOSER */}
          <div className="composer-wrapper">

            <div className="message-composer">

              {/* FILE PREVIEW */}
              {selectedFile && (
                <div className="selected-file-preview">
                  <File size={18} />

                  <div className="selected-file-info">
                    <span title={selectedFile.name}>
                      {selectedFile.name}
                    </span>

                    <small>
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </small>
                  </div>

                  <button
                    type="button"
                    className="remove-file-button"
                    onClick={clearSelectedFile}
                    aria-label="Remove selected file"
                    title="Remove file"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              <textarea
                placeholder="Message ApnaGPT..."
                value={message}
                disabled={sending}
                rows={1}
                onChange={(event) => {
                  setMessage(event.target.value);

                  event.target.style.height = "auto";
                  event.target.style.height =
                    `${Math.min(event.target.scrollHeight, 160)}px`;
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
              />

              <div className="composer-footer">

                {/* HIDDEN FILE INPUT */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.webp"
                  hidden
                  onChange={handleFileChange}
                />

                {/* ATTACH BUTTON */}
                <button
                  className="composer-tool"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sending}
                >
                  <Paperclip size={19} />
                  Attach
                </button>

                {/* SEND BUTTON */}
                <button
                  className="send-button"
                  onClick={handleSend}
                  disabled={(!message.trim() && !selectedFile) || sending || loadingMessages}
                  aria-label="Send message"
                  type="button"
                >
                  {sending ? (
                    <LoaderCircle
                      size={17}
                      className="loading-spinner"
                    />
                  ) : (
                    <Send size={17} />
                  )}
                </button>

              </div>
            </div>

            <p className="disclaimer">
              ApnaGPT can make mistakes. Verify important information.
            </p>

          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
