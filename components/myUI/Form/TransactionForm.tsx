"use client";
import { createTransaction, updateTransaction } from "@/backend/transaction";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { book, user } from "@/lib/generated/prisma/client";
import { TableItemTransactionEditType } from "@/types";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";

type FormType = {
  bookId: string;
  userId: string;
  returned: boolean;
};

const TransactionForm = ({
  originalValue,
  book,
  user,
}: {
  book: book[];
  user: user[];
  originalValue?: TableItemTransactionEditType;
}) => {
  const router = useRouter();
  const [form, setForm] = useState<FormType>({
    userId: originalValue?.user.id || "",
    bookId: originalValue?.book.id || "",
    returned: originalValue?.returned || false,
  });
  const [selectedBookTitle, setSelectedBookTitle] = useState<string>(
    originalValue
      ? `${originalValue?.book.title} | ${originalValue?.book.author}`
      : "",
  );
  const [selectedUserName, setSelectedUserName] = useState<string>(
    originalValue
      ? `${originalValue?.user.name} | ${originalValue?.user.email}`
      : "",
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (originalValue) {
        const response = await updateTransaction({
          ...form,
          id: originalValue.id,
        });
        if (response.success) {
          toast.success("Successfully update the transaction");
          router.push("/admin/dashboard/transaction");
        } else {
          toast.error(response.message);
        }
      } else {
        const response = await createTransaction(form);
        if (response.success) {
          toast.success("Successfully add a new transaction");
          setForm({
            returned: false,
            userId: "",
            bookId: "",
          });
          router.refresh();
        } else {
          toast.error(response.message);
        }
      }
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error("Unexpected error");
    }
  }

  return (
    <div className="lg:w-150">
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">
        Add Transaction
      </h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Book</Label>
            <Combobox
              items={book}
              onValueChange={(e) => {
                const selectedBook = book.find((b) => b.id === e);
                setForm({ ...form, bookId: e as string });
                setSelectedBookTitle(
                  selectedBook
                    ? `${selectedBook.title} | ${selectedBook.author}`
                    : "",
                );
              }}
            >
              <ComboboxInput
                placeholder="Select a book"
                value={selectedBookTitle}
                onChange={(e) => setSelectedBookTitle(e.target.value)}
              />

              <ComboboxContent>
                <ComboboxEmpty>No items found.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item.id} value={item.id}>
                      {item.title} | {item.author}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">User</Label>
            <Combobox
              items={user}
              onValueChange={(e) => {
                const selectedUser = user.find((b) => b.id === e);
                setForm({ ...form, userId: e as string });
                setSelectedUserName(
                  selectedUser
                    ? `${selectedUser.name} | ${selectedUser.email}`
                    : "",
                );
              }}
            >
              <ComboboxInput
                placeholder="Select a user"
                value={selectedUserName}
                onChange={(e) => setSelectedUserName(e.target.value)}
              />
              <ComboboxContent>
                <ComboboxEmpty>No items found.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item.id} value={item.id}>
                      {item.name} | {item.email}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Status</Label>
            <Combobox
              value={form.returned ? "Returned" : "Not Returned"}
              onValueChange={(e) =>
                setForm({ ...form, returned: e === "Returned" })
              }
            >
              <ComboboxInput placeholder="Select transaction status" />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxItem value={"Returned"}>Returned</ComboboxItem>
                  <ComboboxItem value={"Not Returned"}>
                    Not Returned
                  </ComboboxItem>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
        </div>
        <Button className="mt-5">Submit</Button>
      </form>
    </div>
  );
};

export default TransactionForm;
