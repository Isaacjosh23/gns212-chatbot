"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import MenuIcon from "../ui/icons/menu";
import { useLogout } from "@/store/hooks/useLogout";
import { useChatContext } from "@/context/ChatContext";
import DeleteModal from "./DeleteModal";
import MenuDotsIcon from "../ui/icons/menu-dots";
import useChatSidebar from "@/hooks/useChatSidebar";
import DropDown from "./DropDown";
import ConversationItem from "./ConversationItem";

export function MobileMenu() {
  const {
    conversations,
    activeConversationId,
    handleNewConversation,
    handleSelectConversation,
    isLoadingConversations,
  } = useChatContext();

  const { logout } = useLogout();

  const [isOpen, setIsOpen] = useState(false);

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

  const handleSelect = (id: string) => {
    handleSelectConversation(id);
    setIsOpen(false);
  };

  const handleNew = () => {
    handleNewConversation();
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden flex items-center justify-center p-2 hover:bg-[var(--navy-mid)] rounded cursor-pointer"
        aria-label="Toggle menu"
      >
        <MenuIcon className="w-8 h-8 text-white" />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        className={`fixed left-0 top-0 h-[100dvh] w-[25rem] bg-[var(--bg-surface)] border-r border-[var(--navy-mid)]/10 flex flex-col md:hidden transform transition-transform duration-300 z-50 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex-shrink-0 p-3 border-b border-[var(--navy-mid)]/10">
          <Button
            onClick={handleNew}
            className="w-full bg-[var(--navy)] hover:bg-[var(--navy-mid)] text-white text-xl cursor-pointer"
          >
            + New Chat
          </Button>
        </div>

        <div className="flex-1 px-2 py-3 space-y-1 min-h-0">
          {isLoadingConversations ? (
            <div className="flex justify-center py-6">
              <div className="h-6 w-6 border-2 border-[var(--navy)] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="text-xl text-navy px-2 py-3">No conversations yet</p>
          ) : (
            conversations.map((conv) => (
              <div key={conv.id} className="relative group">
                <ConversationItem
                  conv={conv}
                  isActive={activeConversationId === conv.id}
                  isRenaming={renameId === conv.id}
                  renameValue={renameValue}
                  onSelect={handleSelect}
                  onRenameChange={setRenameValue}
                  onRenameConfirm={handleRenameConfirm}
                  onRenameCancel={() => {
                    setRenameId(null);
                    setRenameValue("");
                  }}
                />

                {renameId !== conv.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === conv.id ? null : conv.id);
                    }}
                    className={`absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer transition-opacity ${
                      activeConversationId === conv.id
                        ? "opacity-100 hover:bg-white/20"
                        : "opacity-0 group-hover:opacity-100 hover:bg-black/10"
                    }`}
                  >
                    <MenuDotsIcon className="size-9" />
                  </button>
                )}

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

        <div className="flex-shrink-0 p-3 border-t border-[var(--navy-mid)]/10">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full cursor-pointer text-xl text-foreground"
          >
            Logout
          </Button>
        </div>
      </div>

      {deleteModalId && (
        <DeleteModal
          onHandleDelete={handleDeleteConfirm}
          onModalDelete={setDeleteModalId}
        />
      )}
    </>
  );
}
