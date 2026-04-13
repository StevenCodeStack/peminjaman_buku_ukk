"use server";
import { UserType } from "@/types";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function auth(): Promise<UserType> {
  const cookie = await cookies();
  const token = cookie.get("token");
  if (!token) redirect("/login");
  try {
    const user = jwt.verify(token.value, process.env.JWT_SECRET!) as UserType;
    return user;
  } catch (error) {
    redirect("/login");
  }
}

export async function authNoRedirect(): Promise<UserType | null> {
  const cookie = await cookies();
  const token = cookie.get("token");
  if (!token) return null;
  try {
    const user = jwt.verify(token.value, process.env.JWT_SECRET!) as UserType;
    return user;
  } catch (error) {
    return null;
  }
}
