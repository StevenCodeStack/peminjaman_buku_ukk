"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pen, PenBox, Trash } from "lucide-react";
import Link from "next/link";
import React from "react";

const TableActionButton = ({
  editLink,
  deleteObj,
}: {
  editLink?: string;
  deleteObj?: {
    deleteFunc: () => void;
    deleteMessage: string;
    disabled?: boolean;
  };
}) => {
  return (
    <div className="flex w-fit gap-3">
      {editLink && (
        <Link href={editLink}>
          <Button className="bg-yellow-400 px-5">
            <PenBox />
          </Button>
        </Link>
      )}
      {deleteObj && (
        <Dialog>
          <DialogTrigger asChild>
            <Button
              disabled={deleteObj.disabled}
              className="bg-red-500 px-5 disabled:bg-red-500/70"
            >
              <Trash />
            </Button>
          </DialogTrigger>
          <DialogContent className="p-5">
            <DialogHeader>
              <DialogTitle>Are you absolutely sure?</DialogTitle>
              <DialogDescription>{deleteObj.deleteMessage}</DialogDescription>
            </DialogHeader>
            <div className="flex w-full justify-end gap-3">
              <DialogClose asChild>
                <Button variant={"ghost"} className="border border-slate-500">
                  Cancel
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button onClick={() => deleteObj.deleteFunc()}>Continue</Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TableActionButton;
