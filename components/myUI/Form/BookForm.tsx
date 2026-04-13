"use client";
import { createBook, updateBook } from "@/backend/book";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { book } from "@/lib/generated/prisma/client";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";

type FormType = {
  title: string;
  author: string;
  page: number;
  amount: number;
};

const BookForm = ({ originalValue }: { originalValue?: book }) => {
  const router = useRouter();
  const [form, setForm] = useState<FormType>({
    title: originalValue?.title || "",
    author: originalValue?.author || "",
    page: originalValue?.page || 0,
    amount: originalValue?.amount || 0,
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (originalValue) {
        const response = await updateBook({ ...form, id: originalValue.id });
        if (response.success) {
          toast.success("Successfully add update the book");
          router.push("/admin/dashboard/book");
        } else {
          toast.error(response.message);
        }
      } else {
        const response = await createBook(form);
        if (response.success) {
          toast.success("Successfully add a new book");
          setForm({
            title: "",
            author: "",
            page: 0,
            amount: 0,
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
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">Add Book</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Title</Label>
            <Input
              value={form.title}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Author</Label>
            <Input
              value={form.author}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Page</Label>
            <Input
              value={form.page}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              type="number"
              onChange={(e) =>
                setForm({ ...form, page: Number(e.target.value) })
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Amount</Label>
            <Input
              value={form.amount}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              type="number"
              onChange={(e) =>
                setForm({ ...form, amount: Number(e.target.value) })
              }
            />
          </div>
        </div>
        <Button className="mt-5">Submit</Button>
      </form>
    </div>
  );
};

export default BookForm;
