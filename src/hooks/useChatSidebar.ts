import { useChatContext } from "@/context/ChatContext";
import { useEffect, useRef, useState } from "react";

export default function useChatSidebar() {
  const { handleDeleteConversation, handleRenameConversation } =
    useChatContext();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteModalId) return;
    await handleDeleteConversation(deleteModalId);
    setDeleteModalId(null);
  };

  const handleRenameConfirm = async () => {
    if (!renameId || !renameValue.trim()) return;
    await handleRenameConversation(renameId, renameValue.trim());
    setRenameId(null);
    setRenameValue("");
  };

  return {
    menuRef,
    openMenuId,
    setOpenMenuId,
    renameId,
    setRenameId,
    renameValue,
    setRenameValue,
    deleteModalId,
    setDeleteModalId,
    handleDeleteConfirm,
    handleRenameConfirm,
  };
}
