"use client";

import { Button } from "@/components/ui/button";
import { useChatContext } from "@/context/ChatContext";

export function ChatSidebar() {
  const {
    conversations,
    activeConversationId,
    isLoadingConversations,
    handleSelectConversation,
    handleNewConversation,
  } = useChatContext();

  return (
    <div className="w-72 lg:w-80 flex-shrink-0 border-r border-[var(--navy-mid)]/10 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-[var(--navy-mid)]/10">
        <Button
          onClick={handleNewConversation}
          className="w-full bg-[var(--navy)] hover:bg-[var(--navy-mid)] text-white text-xl cursor-pointer"
        >
          + New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
        {isLoadingConversations ? (
          <div className="flex justify-center py-6">
            <div className="h-6 w-6 border-2 border-[var(--navy)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="text-xl text-foreground px-2 py-3">
            No conversations yet
          </p>
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => handleSelectConversation(conv.id)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors line-clamp-2 text-xl cursor-pointer ${
                activeConversationId === conv.id
                  ? "bg-[var(--gold)] text-white font-medium"
                  : "text-foreground hover:bg-[var(--bg-page)]"
              }`}
            >
              {conv.title}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
