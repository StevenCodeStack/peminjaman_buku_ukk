"use server";

import { user } from "@/lib/generated/prisma/client";
import prisma from "@/lib/prismaSingleton";
import { ApiType, GetUserType } from "@/types";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type CreateUserParams = {
  name: string;
  email: string;
  password: string;
  type: "admin" | "user";
  confirmed: boolean;
};

type RegisterParams = { name: string; email: string; password: string };

type LoginParams = { email: string; password: string };

export async function getUser(
  search: string = "",
): Promise<ApiType<GetUserType[]>> {
  try {
    const data = await prisma.user.findMany({
      where: {
        OR: [{ name: { contains: search } }, { email: { contains: search } }],
      },
      include: {
        _count: { select: { transaction: { where: { returned: false } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function createUser({
  name,
  email,
  password,
  type,
  confirmed,
}: CreateUserParams): Promise<ApiType<user>> {
  try {
    if (!email.includes("@"))
      return { success: false, message: "Use a valid email" };
    const duplicateEmail = await prisma.user.findUnique({ where: { email } });
    if (duplicateEmail)
      return { success: false, message: "Email already Exist" };

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, type, confirmed },
    });

    return { success: true, data: user };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function updateUser({
  id,
  name,
  email,
  password,
  type,
  confirmed,
}: CreateUserParams & { id: string; password?: string }): Promise<ApiType> {
  try {
    if (!email.includes("@"))
      return { success: false, message: "Use a valid email" };

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return { success: false, message: "User Not Found" };

    const duplicateEmail = await prisma.user.findFirst({
      where: { email, NOT: { id } },
    });
    if (duplicateEmail)
      return { success: false, message: "Email already Exist" };

    const hashedPassword = password
      ? await bcrypt.hash(password, 10)
      : user.password;

    await prisma.user.update({
      where: { id },
      data: { name, email, password: hashedPassword, type, confirmed },
    });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function deleteUser(id: string): Promise<ApiType> {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { transaction: { where: { returned: false } } },
    });
    if (!user) return { success: false, message: "User Not Found" };
    if (user.transaction.length > 0)
      return { success: false, message: "User have an active transaction" };

    await prisma.user.delete({ where: { id } });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function login({
  email,
  password,
}: LoginParams): Promise<ApiType<user>> {
  try {
    const cookie = await cookies();

    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) return { success: false, message: "User Not Found" };

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return { success: false, message: "Wrong Password" };

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        type: user.type,
        confirmed: user.confirmed,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" },
    );

    cookie.set("token", token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return { success: true, data: user };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function register({
  name,
  email,
  password,
}: RegisterParams): Promise<ApiType<user>> {
  try {
    const cookie = await cookies();
    const response = await createUser({
      name,
      email,
      password,
      type: "user",
      confirmed: false,
    });

    if (!response.success) return { success: false, message: response.message };

    const user = response.data;
    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        type: user.type,
        confirmed: user.confirmed,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" },
    );

    cookie.set("token", token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return { success: true, data: user };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function logout() {
  const cookie = await cookies();
  cookie.delete("token");
  redirect("/");
}
