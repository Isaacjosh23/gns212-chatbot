import { Conversation } from "@/types/chat";

interface DropDownProps {
  conv: Conversation;
  onMenuRef: React.RefObject<HTMLDivElement | null>;
  onRenameId: (str: string | null) => void;
  onRenameValue: (str: string) => void;
  onSetOpenMenuId: (str: string | null) => void;
  onModalDeleteId: (str: string | null) => void;
}

function DropDown({
  conv,
  onMenuRef,
  onRenameId,
  onRenameValue,
  onSetOpenMenuId,
  onModalDeleteId,
}: DropDownProps) {
  return (
    <div
      ref={onMenuRef}
      className="absolute right-0 top-8 z-50 w-36 bg-[var(--bg-surface)] border border-[var(--navy-mid)]/20 rounded-lg shadow-lg overflow-hidden"
    >
      <button
        onClick={() => {
          onRenameId(conv.id);
          onRenameValue(conv.title);
          onSetOpenMenuId(null);
        }}
        className="w-full text-left px-4 py-2 text-xl text-foreground hover:bg-[var(--bg-page)] cursor-pointer transition-colors"
      >
        Rename
      </button>
      <button
        onClick={() => {
          onModalDeleteId(conv.id);
          onSetOpenMenuId(null);
        }}
        className="w-full text-left px-4 py-2 text-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer transition-colors"
      >
        Delete
      </button>
    </div>
  );
}

export default DropDown;
