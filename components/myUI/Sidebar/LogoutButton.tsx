"use client";
import { logout } from "@/backend/user";
import { LogOut } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const LogoutButton = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex items-center gap-2 border-t border-slate-400 px-1 py-3 text-[12px] font-semibold text-red-600">
          <LogOut className="h-4 w-4" /> Logout
        </div>
      </DialogTrigger>
      <DialogContent className="p-5">
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <DialogDescription>
            Are you sure you want to logout?
          </DialogDescription>
        </DialogHeader>
        <div className="flex w-full justify-end gap-3">
          <DialogClose asChild>
            <Button variant={"ghost"} className="border border-slate-500">
              Cancel
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={() => logout()}>Continue</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LogoutButton;
