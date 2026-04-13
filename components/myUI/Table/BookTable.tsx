"use client";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import React from "react";
import TableActionButton from "./TableActionButton";
import { GetBookType } from "@/types";
import { BookOpenIcon } from "lucide-react";
import { deleteBook } from "@/backend/book";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SearchForm from "./SearchForm";

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
    <div className="mb-4 rounded-full bg-gray-100 p-4">
      <BookOpenIcon className="h-10 w-10 text-gray-400" />
    </div>
    <h3 className="mb-2 text-lg font-medium text-gray-900">No books found</h3>
    <p className="text-sm text-gray-500">
      Get started by adding your first book to the collection.
    </p>
  </div>
);

const BookTable = ({ data }: { data: GetBookType[] }) => {
  const router = useRouter();
  if (!data || data.length === 0) {
    return (
      <div>
        <header className="mt-5 mb-6">
          <div className="flex flex-col justify-between md:flex-row md:items-end">
            <div className="">
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                Book Inventory
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Manage your book collection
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

  async function handleDelete(id: string) {
    try {
      const response = await deleteBook(id);
      if (response.success) {
        toast.success("Successfully deleting the book");
        router.refresh();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error("Unexpected error");
    }
  }

  const totalStock = data.reduce((sum, book) => sum + book.amount, 0);
  const totalBorrowed = data.reduce(
    (sum, book) => sum + book._count.transaction,
    0,
  );

  return (
    <div>
      <header className="my-6">
        <div className="flex flex-col justify-between md:flex-row md:items-end">
          <div className="">
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
              Book Inventory
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your book collection
            </p>
          </div>
          <SearchForm />
        </div>

        <div className="mt-4 flex gap-4">
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              Total Books
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {data.length}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              In Stock
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {totalStock - totalBorrowed}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 px-4 py-2">
            <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
              Borrowed
            </span>
            <p className="text-2xl font-semibold text-gray-900">
              {totalBorrowed}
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
                  Title
                </TableHead>
                <TableHead className="min-w-50 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Author
                </TableHead>
                <TableHead className="w-14 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Pages
                </TableHead>
                <TableHead className="w-40 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Stock
                </TableHead>
                <TableHead className="w-30 py-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((book, index) => (
                <TableRow
                  key={book.id}
                  className={`transition-colors duration-150 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/30"} hover:bg-gray-100`}
                >
                  <TableCell className="py-3">
                    <div>
                      <p className="font-medium text-gray-900">{book.title}</p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        ID: {book.id.slice(0, 8)}...
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-gray-600">
                    {book.author}
                  </TableCell>
                  <TableCell className="py-3">
                    <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                      {book.page} pgs
                    </span>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold text-gray-900">
                          {book.amount}
                        </span>
                        <span className="text-sm text-gray-500">total</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-green-500">
                          {book.amount - book._count.transaction} available
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <TableActionButton
                      editLink={`/admin/dashboard/book/${book.id}`}
                      deleteObj={{
                        deleteFunc: async () => await handleDelete(book.id),
                        deleteMessage: `Are you sure you want to remove ${book.title}?`,
                      }}
                    />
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

export default BookTable;
