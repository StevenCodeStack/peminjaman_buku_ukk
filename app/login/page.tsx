"use client";
import { login } from "@/backend/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { redirect, useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";

type UserDataType = { email: string; password: string };

const page = () => {
  const router = useRouter();
  const [userData, setUserData] = useState<UserDataType>({
    email: "",
    password: "",
  });
  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    try {
      const response = await login(userData);
      if (response.success) {
        toast.success("Successfully login");
        router.push(`/${response.data.type}/dashboard`);
      } else toast.error(response.message);
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error("Unexpected error");
    }
  }
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="min-w-90 rounded-md border border-slate-400 p-5">
        <form onSubmit={handleLogin}>
          <h1 className="text-center text-4xl font-semibold">Login</h1>
          <Separator />
          <div className="flex flex-col gap-4">
            <div className="">
              <Label className="mb-2">Email</Label>
              <Input
                name="login-email"
                onChange={(e) =>
                  setUserData({ ...userData, email: e.target.value })
                }
              />
            </div>
            <div className="">
              <Label className="mb-2">Password</Label>
              <Input
                type="password"
                name="login-password"
                onChange={(e) =>
                  setUserData({ ...userData, password: e.target.value })
                }
              />
            </div>
            <Button className="w-fit px-5">Login</Button>
          </div>
        </form>
        <p className="mt-4 text-center text-sm">
          Dont have an account?{" "}
          <span
            className="text-blue-600"
            onClick={() => router.push("/register")}
          >
            Register here!
          </span>
        </p>
      </div>
    </div>
  );
};

export default page;
