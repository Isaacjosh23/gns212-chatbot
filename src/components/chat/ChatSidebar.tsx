"use client";

import { Button } from "@/components/ui/button";
import { useChatContext } from "@/context/ChatContext";
import DeleteModal from "./DeleteModal";
import MenuDotsIcon from "../ui/icons/menu-dots";
import useChatSidebar from "@/hooks/useChatSidebar";
import DropDown from "./DropDown";
import ConversationItem from "./ConversationItem";

export function ChatSidebar() {
  const {
    conversations,
    activeConversationId,
    isLoadingConversations,
    handleSelectConversation,
    handleNewConversation,
  } = useChatContext();

  const {
    menuRef,
    renameId,
    renameValue,
    openMenuId,
    setOpenMenuId,
    setRenameId,
    setRenameValue,
    deleteModalId,
    setDeleteModalId,
    handleDeleteConfirm,
    handleRenameConfirm,
  } = useChatSidebar();

  return (
    <>
      <div className="w-[24rem] lg:w-104 flex-shrink-0 border-r border-[var(--navy-mid)]/10 flex flex-col">
        <div className="p-3 border-b border-[var(--navy-mid)]/10">
          <Button
            onClick={handleNewConversation}
            className="w-full bg-[var(--navy)] hover:bg-[var(--navy-mid)] text-white text-xl cursor-pointer"
          >
            + New Chat
          </Button>
        </div>

        <div className="flex-1 px-2 py-3 space-y-1">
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
              <div key={conv.id} className="relative group">
                {/* Rename input */}
                <ConversationItem
                  conv={conv}
                  isActive={activeConversationId === conv.id}
                  isRenaming={renameId === conv.id}
                  renameValue={renameValue}
                  onSelect={handleSelectConversation}
                  onRenameChange={setRenameValue}
                  onRenameConfirm={handleRenameConfirm}
                  onRenameCancel={() => {
                    setRenameId(null);
                    setRenameValue("");
                  }}
                />

                {/* 3-dot button */}
                {renameId !== conv.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === conv.id ? null : conv.id);
                    }}
                    className={`absolute right-1 top-1/2 -translate-y-1/2 rounded cursor-pointer transition-opacity ${
                      activeConversationId === conv.id
                        ? "opacity-100 hover:bg-white/20"
                        : "opacity-0 group-hover:opacity-100 hover:bg-black/10"
                    }`}
                  >
                    <MenuDotsIcon className="size-9 text-foreground" />
                  </button>
                )}

                {/* Dropdown menu */}
                {openMenuId === conv.id && (
                  <DropDown
                    conv={conv}
                    onMenuRef={menuRef}
                    onRenameId={setRenameId}
                    onRenameValue={setRenameValue}
                    onSetOpenMenuId={setOpenMenuId}
                    onModalDeleteId={setDeleteModalId}
                  />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete warning modal */}
      {deleteModalId && (
        <DeleteModal
          onHandleDelete={handleDeleteConfirm}
          onModalDelete={setDeleteModalId}
        />
      )}
    </>
  );
}
