"use client";

import { Separator } from "@/components/ui/separator";
import { capitalize } from "@/lib/utils";
import { adminLink, userLink, UserType } from "@/types";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import LogoutButton from "./LogoutButton";

const MobileMenu = ({ user }: { user: UserType }) => {
  const links = user.type === "admin" ? adminLink : userLink;
  const [open, setOpen] = useState(false);
  return (
    <div className="p-3 lg:hidden">
      <Menu onClick={() => setOpen(true)} />
      <div
        className={`absolute top-0 left-0 z-555 h-screen w-full bg-black/50 transition-all ${!open && "hidden"}`}
      ></div>
      <div
        className={`absolute top-0 z-999 flex flex-col transition-all ${open ? "left-0" : "-left-100"} h-screen w-65 border-r border-slate-800 bg-white p-3`}
      >
        <div className="flex justify-end">
          <X onClick={() => setOpen(false)} className="" />
        </div>
        <div className="flex grow flex-col justify-between px-3 pt-5">
          <div className="">
            <h1 className="font-semibold">Dashboard</h1>
            <p className="text-[12px] text-slate-800">
              {capitalize(user.type)}
            </p>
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
        </div>
        <LogoutButton />
      </div>
    </div>
  );
};

export default MobileMenu;
