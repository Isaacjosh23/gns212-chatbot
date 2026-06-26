"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { ChatMessage, Conversation } from "@/types/chat";
import {
  getConversations,
  createConversation,
  updateConversationTitle,
  deleteConversation,
} from "@/lib/supabase/conversations";
import { getMessages, saveMessage } from "@/lib/supabase/messages";

interface ChatContextType {
  conversations: Conversation[];
  activeConversationId: string | undefined;
  currentMessages: ChatMessage[];
  isLoading: boolean;
  isLoadingConversations: boolean;
  isDarkMode: boolean;
  isMobileMenuOpen: boolean;
  isLoadingMessages: boolean;
  handleSendMessage: (message: string) => Promise<void>;
  handleSuggestionClick: (question: string) => void;
  handleNewConversation: () => void;
  handleSelectConversation: (id: string) => void;
  toggleDarkMode: () => void;
  toggleMobileMenu: () => void;
  handleDeleteConversation: (id: string) => Promise<void>;
  handleRenameConversation: (id: string, title: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | undefined
  >();
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("darkMode");
      return saved === "true";
    }
    return false;
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const loadConversations = async () => {
      setIsLoadingConversations(true);
      const data = await getConversations();
      const mapped: Conversation[] = data.map(
        (c: {
          id: string;
          title: string;
          created_at: string;
          updated_at: string;
        }) => ({
          id: c.id,
          title: c.title,
          messages: [],
          createdAt: new Date(c.created_at),
          updatedAt: new Date(c.updated_at),
        }),
      );
      setConversations(mapped);
      setIsLoadingConversations(false);
    };
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeConversationId) {
      setCurrentMessages([]);
      return;
    }

    const loadMessages = async () => {
      setIsLoadingMessages(true);
      const data = await getMessages(activeConversationId);
      const mapped: ChatMessage[] = data.map(
        (m: {
          id: string;
          role: "user" | "assistant";
          content: string;
          citations: { chapter: number; page: number }[];
          created_at: string;
        }) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          citations: m.citations || [],
          timestamp: new Date(m.created_at),
        }),
      );
      setCurrentMessages(mapped);
      setIsLoadingMessages(false);
    };

    loadMessages();
  }, [activeConversationId]);

  const generateConversationTitle = async (
    message: string,
  ): Promise<string> => {
    try {
      const response = await fetch("/api/generate-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      return data.title || message.substring(0, 30);
    } catch {
      return message.substring(0, 30);
    }
  };

  const handleSendMessage = async (message: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: message,
      role: "user",
      timestamp: new Date(),
    };

    let targetConvId = activeConversationId;
    const isNewConversation =
      !activeConversationId ||
      !conversations.some((c) => c.id === activeConversationId);

    if (isNewConversation) {
      const title = await generateConversationTitle(message);
      const newConv = await createConversation(title);
      if (!newConv) return;

      targetConvId = newConv.id;

      setConversations((prev) => [
        {
          id: newConv.id,
          title: newConv.title,
          messages: [],
          createdAt: new Date(newConv.created_at),
          updatedAt: new Date(newConv.updated_at),
        },
        ...prev,
      ]);
      setActiveConversationId(newConv.id);
    } else {
      const isDefaultTitle =
        conversations.find((c) => c.id === activeConversationId)?.title ===
        "New Conversation";

      if (isDefaultTitle && targetConvId) {
        const newTitle = await generateConversationTitle(message);
        await updateConversationTitle(targetConvId, newTitle);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId ? { ...c, title: newTitle } : c,
          ),
        );
      }
    }

    if (!targetConvId) return;

    await saveMessage(targetConvId, "user", message);
    setCurrentMessages((prev) => [...prev, userMessage]);

    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          conversationHistory: currentMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      await saveMessage(
        targetConvId,
        "assistant",
        data.content,
        data.citations || [],
      );

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: data.content,
        role: "assistant",
        timestamp: new Date(),
        citations: data.citations,
      };

      setCurrentMessages((prev) => [...prev, assistantMessage]);

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConvId ? { ...conv, updatedAt: new Date() } : conv,
        ),
      );
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (question: string) => {
    handleSendMessage(question);
  };

  const handleNewConversation = () => {
    setActiveConversationId(undefined);
    setCurrentMessages([]);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(undefined);
      setCurrentMessages([]);
    }
  };

  const handleRenameConversation = async (id: string, title: string) => {
    await updateConversationTitle(id, title);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c)),
    );
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newMode = !prev;
      if (newMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("darkMode", String(newMode));
      return newMode;
    });
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        currentMessages,
        isLoading,
        isLoadingConversations,
        isLoadingMessages,
        isDarkMode,
        isMobileMenuOpen,
        handleSendMessage,
        handleSuggestionClick,
        handleNewConversation,
        handleSelectConversation,
        toggleDarkMode,
        toggleMobileMenu,
        handleDeleteConversation,
        handleRenameConversation,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
}
