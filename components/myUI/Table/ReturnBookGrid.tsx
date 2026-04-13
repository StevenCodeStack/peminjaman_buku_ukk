"use client";
import { GetBookType, GetMyBorrowedBookType } from "@/types";
import React from "react";
import {
  BookOpen,
  User,
  Layers,
  Calendar,
  BookMarked,
  ArrowRight,
  Library,
} from "lucide-react";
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
import { borrowBook } from "@/backend/transaction";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchForm from "./SearchForm";
import { cn } from "@/lib/utils";
import { createReturnConfirmation } from "@/backend/returnConfirmation";

const colors = [
  "from-rose-400 to-rose-600",
  "from-blue-400 to-blue-600",
  "from-emerald-400 to-emerald-600",
  "from-purple-400 to-purple-600",
  "from-amber-400 to-amber-600",
  "from-indigo-400 to-indigo-600",
  "from-pink-400 to-pink-600",
  "from-teal-400 to-teal-600",
];

const ReturnBookGrid = ({ data }: { data: GetMyBorrowedBookType[] }) => {
  return (
    <div className="p-5">
      <header className="mb-5 flex w-full items-center justify-between">
        <h1 className="text-3xl font-semibold">Return a book</h1>
        <SearchForm />
      </header>
      <div className="mx-auto max-w-7xl">
        {data.length === 0 ? (
          <div className="py-20 text-center">
            <BookOpen className="mx-auto mb-4 h-16 w-16 text-stone-300" />
            <p className="text-stone-500">
              You are not borrowing a book currently
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.map((transaction, i) => (
              <BookCard key={transaction.id} transaction={transaction} i={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const BookCard = ({
  transaction,
  i,
}: {
  transaction: GetMyBorrowedBookType;
  i: number;
}) => {
  const router = useRouter();

  async function handleReturn(id: string) {
    try {
      const response = await createReturnConfirmation(id);
      if (response.success) {
        toast.success(
          "Successfully request to return a book. Wait for admin confirmation",
        );
        router.refresh();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error("Unexpected error");
    }
  }

  return (
    <div className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:shadow-2xl">
      <div
        className={`relative h-48 bg-linear-to-br ${colors[i % colors.length]} flex items-center justify-center overflow-hidden`}
      >
        <div className="absolute inset-0 bg-black/5 transition-colors group-hover:bg-black/0" />
        <BookMarked className="h-20 w-20 text-white/90 drop-shadow-lg" />

        <div
          className={cn(
            transaction.returnconfirmation.length > 0
              ? "bg-yellow-500"
              : new Date() < transaction.expiredDate
                ? "bg-green-500"
                : "bg-red-500",
            "absolute top-3 right-3 rounded-full px-2 py-1 text-xs font-semibold text-white shadow-lg",
          )}
        >
          {transaction.returnconfirmation.length > 0
            ? "Pending"
            : new Date() < transaction.expiredDate
              ? "Borrowing"
              : "Late"}
        </div>
      </div>

      <div className="p-4">
        <h3 className="mb-1 line-clamp-1 text-lg font-bold text-stone-800 transition-colors">
          {transaction.book.title}
        </h3>

        <div className="mb-3 flex items-center gap-2 text-sm text-stone-500">
          <User className="h-3.5 w-3.5" />
          <span className="line-clamp-1">{transaction.book.author}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 text-stone-600">
            <Layers className="h-3.5 w-3.5" />
            <span>{transaction.book.page} pages</span>
          </div>
          <div className="flex items-center gap-1.5 text-stone-600">
            <Calendar className="h-3.5 w-3.5" />
            <span>{new Date(transaction.book.createdAt).getFullYear()}</span>
          </div>
        </div>
        <div className="mt-2 mb-4 flex items-center gap-1.5 text-sm text-stone-600">
          <Calendar className="h-3.5 w-3.5" />
          <span>Due Date: {transaction.expiredDate.toLocaleDateString()}</span>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <button
              className={`flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 py-2.5 font-medium text-white shadow-md transition-all hover:bg-amber-500 hover:shadow-lg`}
            >
              <BookOpen className="h-4 w-4" />
              Return
            </button>
          </DialogTrigger>
          <DialogContent className="p-5">
            <DialogHeader>
              <DialogTitle>Are you absolutely sure?</DialogTitle>
              <DialogDescription>{`Do you really want to return ${transaction.book.title} by ${transaction.book.author}?`}</DialogDescription>
            </DialogHeader>
            <div className="flex w-full justify-end gap-3">
              <DialogClose asChild>
                <Button variant={"ghost"} className="border border-slate-500">
                  Cancel
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button onClick={() => handleReturn(transaction.id)}>
                  Continue
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ReturnBookGrid;
