"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { togglePublishableKey, deletePublishableKey } from "@/lib/actions/publishable-keys";
import { EditKeyDialog } from "./edit-key-dialog";
import type { ClientIdWithAgent } from "@/lib/actions/publishable-keys";
import type { Agent } from "@prisma/client";

interface KeyActionsProps {
  keyItem: ClientIdWithAgent;
  agents: Agent[];
}

export function KeyActions({ keyItem, agents }: KeyActionsProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = await togglePublishableKey(keyItem.id, !keyItem.is_active);
    if (result.success) {
      toast.success(keyItem.is_active ? "Client ID disabled" : "Client ID enabled");
    } else {
      toast.error(result.error);
    }
  };

  const handleDelete = async () => {
    const result = await deletePublishableKey(keyItem.id);
    if (result.success) {
      toast.success("Client ID deleted");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditOpen(true); }}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleToggle}>
            {keyItem.is_active ? (
              <>
                <ToggleLeft className="mr-2 h-4 w-4" />
                Disable
              </>
            ) : (
              <>
                <ToggleRight className="mr-2 h-4 w-4" />
                Enable
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onClick={(e) => { e.stopPropagation(); setDeleteOpen(true); }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditKeyDialog keyItem={keyItem} agents={agents} open={editOpen} onOpenChange={setEditOpen} />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Client ID?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this client ID. Any apps using it will stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
