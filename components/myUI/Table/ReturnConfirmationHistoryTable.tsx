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
  GetReturnConfirmationHistoryType,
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

const ReturnConfirmationHistoryTable = ({
  data,
}: {
  data: GetReturnConfirmationHistoryType[];
}) => {
  const router = useRouter();
  if (!data || data.length === 0) {
    return (
      <div>
        <header className="mt-5 mb-6">
          <div className="flex flex-col justify-between md:flex-row md:items-end">
            <div className="">
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                Return Confirmation History
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Search for past Return Confirmations
              </p>
            </div>
            <SearchForm />
          </div>
        </header>

        <div className="rounded-lg border border-gray-200 bg-white">
          <EmptyState />
        </div>
      </div>
    );
  }

  const totalRejectedReturnConfirmation = data.filter((e) => !e.confirm).length;
  const totalConfirmedReturnConfirmation = data.filter((e) => e.confirm).length;

  return (
    <div>
      <header className="my-6">
        <div className="flex flex-col justify-between md:flex-row md:items-end">
          <div className="">
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
              Return Confirmation History
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Search for past Return Confirmations
            </p>
          </div>
          <SearchForm />
        </div>

        <div className="mt-4 flex gap-4">
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              Total Transactions
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {data.length}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              Total Rejected return confirmation
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {totalRejectedReturnConfirmation}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              Total accepted return confirmation
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {totalConfirmedReturnConfirmation}
            </p>
          </div>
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
                <TableHead className="w-40 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Confirmed At
                </TableHead>
                <TableHead className="w-40 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Confirmed
                </TableHead>
                <TableHead className="w-30 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Confirmed By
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
                    {requestConfirmation.confirmedAt?.toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-3">
                    {requestConfirmation.confirm ? (
                      <Badge className="bg-green-500">Accepted</Badge>
                    ) : (
                      <Badge className="bg-red-500">Rejected</Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3">
                    {requestConfirmation.admin?.email || "Unknown"}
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

export default ReturnConfirmationHistoryTable;
