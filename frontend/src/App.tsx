
import { useState } from "react";
import {
  Plus,
  MessageSquare,
  Search,
  Settings,
  PanelLeftClose,
  Sparkles,
  Send,
  Paperclip,
  ChevronDown,
  Bot,
} from "lucide-react";

import api from "./services/api";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");

  // Test FastAPI backend connection

const testBackend = async () => {
  try {
    const response = await api.get(
      "http://127.0.0.1:8000/"
    );

    console.log("Backend response:", response.data);

    alert("Backend connected successfully!");

  } catch (error) {
    console.error("Backend connection failed:", error);

    alert("Backend connection failed. Check your server.");
  }
};


  // Temporary message handler
  const handleSend = () => {
    if (!message.trim()) return;
    alert("Your message: " + message);
    setMessage("");
  };

  const conversations = [
    "Introduction to Python",
    "React project development",
    "Database design discussion",
    "Machine Learning basics",
  ];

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

          <button className="icon-button">
            <PanelLeftClose size={19} />
          </button>
        </div>

        <button className="new-chat-button">
          <Plus size={19} />
          <span>New Chat</span>
        </button>

        <div className="sidebar-search">
          <Search size={17} />
          <input placeholder="Search conversations..." />
        </div>

        <div className="sidebar-section">
          <p className="section-title">YOUR WORKSPACE</p>

          <button className="nav-item active">
            <MessageSquare size={18} />
            <span>Chats</span>
          </button>

          <button className="nav-item">
            <Bot size={18} />
            <span>AI Assistants</span>
          </button>
        </div>

        <div className="conversation-section">
          <p className="section-title">RECENT CONVERSATIONS</p>

          {conversations.map((conversation, index) => (
            <button className="conversation-item" key={index}>
              <MessageSquare size={16} />
              <span>{conversation}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="profile-card">
            <div className="avatar">N</div>

            <div className="profile-info">
              <strong>Your Account</strong>
              <span>Personal Workspace</span>
            </div>

            <button className="icon-button">
              <Settings size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="top-header">
          <div>
            <span className="workspace-label">
              PERSONAL WORKSPACE
            </span>

            <h2>AI Assistant</h2>

            <button
              onClick={testBackend}
              style={{
                marginTop: "8px",
                padding: "8px 14px",
                backgroundColor: "#7256e8",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
              }}
            >
              Test Backend
            </button>
          </div>

          <button className="model-selector">
            <Sparkles size={17} />
            Gemini 2.5 Flash
            <ChevronDown size={16} />
          </button>
        </header>

        {/* CHAT AREA */}
        <section className="chat-area">
          <div className="welcome-section">
            <div className="welcome-icon">
              <Sparkles size={30} />
            </div>

            <h1>What can I help you with?</h1>

            <p>
              Your personal AI workspace. Ask questions, explore ideas,
              and get things done.
            </p>

            <div className="suggestion-grid">
              <button className="suggestion-card">
                <Bot size={20} />
                <strong>Learn something new</strong>
                <span>Understand any topic easily</span>
              </button>

              <button className="suggestion-card">
                <MessageSquare size={20} />
                <strong>Write something</strong>
                <span>Create content and documents</span>
              </button>

              <button className="suggestion-card">
                <Sparkles size={20} />
                <strong>Generate ideas</strong>
                <span>Explore creative possibilities</span>
              </button>

              <button className="suggestion-card">
                <Search size={20} />
                <strong>Analyze information</strong>
                <span>Understand complex information</span>
              </button>
            </div>
          </div>

          {/* MESSAGE COMPOSER */}
          <div className="composer-wrapper">
            <div className="message-composer">
              <textarea
                placeholder="Message ApnaGPT..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />

              <div className="composer-footer">
                <button className="composer-tool">
                  <Paperclip size={19} />
                  Attach
                </button>

                <button
                  className="send-button"
                  onClick={handleSend}
                  disabled={!message.trim()}
                >
                  <Send size={17} />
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

export default App;
