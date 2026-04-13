"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";
import TableActionButton from "./TableActionButton";
import {
  GetBookType,
  GetReturnConfirmationType,
  TableItemTransactionEditType,
} from "@/types";
import { BookOpenIcon } from "lucide-react";
import { deleteBook } from "@/backend/book";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchForm from "./SearchForm";
import { Badge } from "@/components/ui/badge";
import { deleteTransaction } from "@/backend/transaction";
import { Button } from "@/components/ui/button";
import { confirmReturnConfirmation } from "@/backend/returnConfirmation";

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
    <div className="mb-4 rounded-full bg-gray-100 p-4">
      <BookOpenIcon className="h-10 w-10 text-gray-400" />
    </div>
    <h3 className="mb-2 text-lg font-medium text-gray-900">
      No Return Confirmation found
    </h3>
    <p className="text-sm text-gray-500">Tell them to return the books</p>
  </div>
);

const ReturnConfirmationTable = ({
  data,
}: {
  data: GetReturnConfirmationType[];
}) => {
  const router = useRouter();
  if (!data || data.length === 0) {
    return (
      <div>
        <header className="mt-5 mb-6">
          <div className="flex flex-col justify-between md:flex-row md:items-end">
            <div className="">
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                Return Confirmation Request
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Manage Users Return Confirmation Request
              </p>
            </div>
            <SearchForm />
          </div>
          <div className="mt-4 flex gap-4">
            <div className="rounded-lg bg-gray-50 px-4 py-2">
              <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                Total return confirmation
              </span>
              <p className="text-2xl font-semibold text-gray-900">
                {data.length}
              </p>
            </div>
          </div>
        </header>

        <div className="rounded-lg border border-gray-200 bg-white">
          <EmptyState />
        </div>
      </div>
    );
  }

  async function handleConfirm(id: string, confirm: boolean) {
    try {
      const response = await confirmReturnConfirmation(id, confirm);
      if (response.success) {
        toast.success(
          `Successfully ${confirm ? "Accepting" : "Rejecting"} the request`,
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
    <div>
      <header className="my-6">
        <div className="flex flex-col justify-between md:flex-row md:items-end">
          <div className="">
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
              Return Confirmation Request
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage Users Return Confirmation Request
            </p>
          </div>
          <SearchForm />
        </div>
      </header>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="border-b border-gray-200 bg-gray-50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="min-w-50 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Name | Email
                </TableHead>
                <TableHead className="min-w-50 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Title | Author
                </TableHead>
                <TableHead className="w-40 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Requested At
                </TableHead>
                <TableHead className="w-30 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((requestConfirmation, index) => (
                <TableRow
                  key={requestConfirmation.id}
                  className={`transition-colors ${index % 2 === 0 ? "bg-white" : "bg-gray-50/30"} hover:bg-gray-100`}
                >
                  <TableCell className="py-3">
                    <div>
                      <p className="font-medium text-gray-900">
                        {requestConfirmation.transaction.user.name} |{" "}
                        {requestConfirmation.transaction.user.email}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        ID: {requestConfirmation.transaction.id.slice(0, 8)}...
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-gray-600">
                    {requestConfirmation.transaction.book.title} |{" "}
                    {requestConfirmation.transaction.book.author}
                  </TableCell>
                  <TableCell className="py-3">
                    {requestConfirmation.createdAt.toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex w-fit gap-3">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="bg-green-500 px-5">Accept</Button>
                        </DialogTrigger>
                        <DialogContent className="p-5">
                          <DialogHeader>
                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                            <DialogDescription>
                              {`Are you sure you want to confirm this return request by ${requestConfirmation.transaction.user.email}`}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex w-full justify-end gap-3">
                            <DialogClose asChild>
                              <Button
                                variant={"ghost"}
                                className="border border-slate-500"
                              >
                                Cancel
                              </Button>
                            </DialogClose>
                            <DialogClose asChild>
                              <Button
                                onClick={() =>
                                  handleConfirm(requestConfirmation.id, true)
                                }
                              >
                                Continue
                              </Button>
                            </DialogClose>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="bg-red-500 px-5 disabled:bg-red-500/70">
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="p-5">
                          <DialogHeader>
                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                            <DialogDescription>
                              {`Are you sure you want to confirm this return request by ${requestConfirmation.transaction.user.email}`}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex w-full justify-end gap-3">
                            <DialogClose asChild>
                              <Button
                                variant={"ghost"}
                                className="border border-slate-500"
                              >
                                Cancel
                              </Button>
                            </DialogClose>
                            <DialogClose asChild>
                              <Button
                                onClick={() =>
                                  handleConfirm(requestConfirmation.id, false)
                                }
                              >
                                Continue
                              </Button>
                            </DialogClose>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="border-t border-gray-200 bg-gray-50 px-4 py-3">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Showing {data.length} rows</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnConfirmationTable;
