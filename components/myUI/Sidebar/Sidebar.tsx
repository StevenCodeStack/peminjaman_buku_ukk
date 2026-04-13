"use server";
import React from "react";
import { Separator } from "../../ui/separator";
import { adminLink, userLink, UserType } from "@/types";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { capitalize } from "@/lib/utils";
import LogoutButton from "./LogoutButton";

const Sidebar = async () => {
  const user = await auth();
  const links = user.type === "admin" ? adminLink : userLink;
  return (
    <div className="hidden max-w-50 min-w-50 flex-col justify-between border-r border-slate-400 px-3 pt-5 lg:flex">
      <div className="">
        <h1 className="font-semibold">Dashboard</h1>
        <p className="text-[12px] text-slate-800">{capitalize(user.type)}</p>
        <Separator />
        <div className="flex flex-col gap-4">
          {links.map((e) => (
            <div key={e.link} className="flex items-center gap-2">
              <e.icon className="h-5 w-5" />
              <Link href={e.link} className="text-[12px] font-semibold">
                {e.title}
              </Link>
            </div>
          ))}
        </div>
      </div>
      <LogoutButton />
    </div>
  );
};

export default Sidebar;
