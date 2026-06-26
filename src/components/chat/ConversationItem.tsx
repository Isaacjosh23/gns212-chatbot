import { Conversation } from "@/types/chat";
import CheckedIcon from "../ui/icons/checked";
import CloseIcon from "../ui/icons/close";

interface ConversationItemProps {
  conv: Conversation;
  isActive: boolean;
  isRenaming: boolean;
  renameValue: string;
  onSelect: (id: string) => void;
  onRenameChange: (value: string) => void;
  onRenameConfirm: () => void;
  onRenameCancel: () => void;
}

function ConversationItem({
  conv,
  isActive,
  isRenaming,
  renameValue,
  onSelect,
  onRenameChange,
  onRenameConfirm,
  onRenameCancel,
}: ConversationItemProps) {
  if (isRenaming) {
    return (
      <div className="flex items-center gap-1 px-2 py-1">
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => onRenameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onRenameConfirm();
            if (e.key === "Escape") onRenameCancel();
          }}
          className="flex-1 text-xl bg-[var(--bg-page)] border border-[var(--navy-mid)]/30 rounded px-2 py-1 text-foreground outline-none focus:border-[var(--navy)]"
        />
        <button
          onClick={onRenameConfirm}
          className="text-[var(--navy)] font-medium cursor-pointer hover:underline"
        >
          <CheckedIcon className="size-7" />
        </button>
        <button
          onClick={onRenameCancel}
          className="text-red-500 cursor-pointer hover:underline"
        >
          <CloseIcon className="size-7" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(conv.id)}
      className={`w-full text-left px-3 py-2 rounded-lg transition-colors line-clamp-2 text-xl cursor-pointer pr-8 ${
        isActive
          ? "bg-[var(--navy)] text-white font-medium"
          : "text-foreground hover:bg-[var(--navy-mid)] hover:text-white"
      }`}
    >
      {conv.title}
    </button>
  );
}

export default ConversationItem;
