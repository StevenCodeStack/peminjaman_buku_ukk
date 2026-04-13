"use client";
import { createBook, updateBook } from "@/backend/book";
import { createUser, updateUser } from "@/backend/user";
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
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";

type FormType = {
  name: string;
  email: string;
  password: string;
  type: "admin" | "user";
  confirmed: boolean;
};

const UserForm = ({ originalValue }: { originalValue?: user }) => {
  const router = useRouter();
  const [form, setForm] = useState<FormType>({
    name: originalValue?.name || "",
    email: originalValue?.email || "",
    password: "",
    type: originalValue?.type || "user",
    confirmed: originalValue?.confirmed || false,
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (originalValue) {
        const response = await updateUser({ ...form, id: originalValue.id });
        if (response.success) {
          toast.success("Successfully add update the user");
          router.push("/admin/dashboard/user");
        } else {
          toast.error(response.message);
        }
      } else {
        const response = await createUser(form);
        if (response.success) {
          toast.success("Successfully add a new user");
          setForm({
            name: "",
            email: "",
            password: "",
            type: "user",
            confirmed: false,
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
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">Add User</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Name</Label>
            <Input
              value={form.name}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Email</Label>
            <Input
              value={form.email}
              type="email"
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">New Password</Label>
            <Input
              value={form.password}
              className="max-w-80 shadow-sm transition-shadow duration-200 hover:shadow"
              type="password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">User Type</Label>
            <Combobox
              value={form.type}
              items={["admin", "user"]}
              onValueChange={(e) =>
                setForm({ ...form, type: e as "admin" | "user" })
              }
            >
              <ComboboxInput placeholder="Select user type" />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxItem value={"admin"}>Admin</ComboboxItem>
                  <ComboboxItem value={"user"}>User</ComboboxItem>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Confirmed Status</Label>
            <Combobox
              value={form.confirmed ? "Confirmed" : "Not Confirmed"}
              onValueChange={(e) =>
                setForm({ ...form, confirmed: e === "Confirmed" })
              }
            >
              <ComboboxInput placeholder="Select user status" />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxItem value={"Not Confirmed"}>
                    Not Confirmed
                  </ComboboxItem>
                  <ComboboxItem value={"Confirmed"}>Confirmed</ComboboxItem>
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

export default UserForm;
