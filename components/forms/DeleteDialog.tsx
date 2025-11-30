import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Spinner } from "../labels/Spinner";
import { Trash2Icon } from "lucide-react";

interface DeleteDialogProps {
  showDeleteDialog?: boolean;
  setShowDeleteDialog?: React.Dispatch<React.SetStateAction<boolean>>;
  onDeleteConfirm: () => void;
  dLoading?: boolean;
}

export function DeleteDialog({
  showDeleteDialog,
  setShowDeleteDialog,
  onDeleteConfirm,
  dLoading,
}: DeleteDialogProps) {
  return (
    <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete confirmation</DialogTitle>
          <DialogDescription>
            This action cannot be undone and will permanently remove its data from our servers.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          {setShowDeleteDialog && (
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
          )}
          <Button variant="destructive" onClick={onDeleteConfirm} disabled={dLoading}>
            Delete
            {dLoading ? <Spinner className="size-4" /> : <Trash2Icon className="size-4" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
