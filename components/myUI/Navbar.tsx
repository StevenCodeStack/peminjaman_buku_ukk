"use server";
import React from "react";
import { Button } from "../ui/button";
import { authNoRedirect } from "@/lib/auth";
import Link from "next/link";

const Navbar = async () => {
  const user = await authNoRedirect();
  return (
    <div className="flex h-16 items-center justify-between border-b border-slate-400 p-5 shadow">
      <h1 className="font-semibold">BorrowBook</h1>
      {user ? (
        <Link href={`/${user.type}/dashboard`}>
          <Button>Dashboard</Button>
        </Link>
      ) : (
        <Link href={"/login"}>
          <Button>Login</Button>
        </Link>
      )}
    </div>
  );
};

export default Navbar;
