import { Button } from "../ui/button";

interface DeleteModalProps {
  onHandleDelete: () => void;
  onModalDelete: (str: string | null) => void;
}

function DeleteModal({ onHandleDelete, onModalDelete }: DeleteModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={() => onModalDelete(null)}
    >
      <div className="bg-[var(--bg-surface)] rounded-xl shadow-xl p-6 w-full max-w-[25rem] sm:max-w-[30rem] grid gap-4">
        <div className="grid gap-1">
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Delete conversation?
          </h2>
          <p className="text-xl text-foreground/70">
            This will permanently delete this conversation and all its messages.
            This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => onModalDelete(null)}
            className="cursor-pointer text-xl text-[var(--navy)] border border-[var(--navy)]"
          >
            Cancel
          </Button>
          <Button
            onClick={onHandleDelete}
            className="bg-red-500 hover:bg-red-600 text-white cursor-pointer text-xl"
          >
            Yes, delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal;
