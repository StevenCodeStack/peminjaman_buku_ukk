"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import { ApiType, GetBookType } from "@/types";

type CreateBookParams = {
  title: string;
  author: string;
  page: number;
  amount: number;
};

export async function createBook({
  title,
  author,
  page,
  amount,
}: CreateBookParams): Promise<ApiType> {
  try {
    if (amount <= 0 || page <= 0)
      return {
        success: false,
        message: "Fill a valid number",
      };

    const duplicateBook = await prisma.book.findFirst({
      where: { title, author },
    });
    if (duplicateBook)
      return {
        success: false,
        message: "Book is already exist. Update it to add the amount",
      };

    await prisma.book.create({ data: { title, author, page, amount } });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function getBook(
  search: string = "",
): Promise<ApiType<GetBookType[]>> {
  try {
    const data = await prisma.book.findMany({
      where: {
        OR: [{ title: { contains: search } }, { author: { contains: search } }],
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

export async function getBorrowBook(
  search: string = "",
): Promise<ApiType<GetBookType[]>> {
  const user = await auth();
  try {
    const book = await prisma.book.findMany({
      where: {
        OR: [{ title: { contains: search } }, { author: { contains: search } }],
        transaction: { none: { userId: user.id, returned: false } },
      },

      include: {
        _count: { select: { transaction: { where: { returned: false } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: book };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function updateBook({
  id,
  title,
  author,
  page,
  amount,
}: CreateBookParams & { id: string }): Promise<ApiType> {
  try {
    if (amount < 0 || page < 0)
      return {
        success: false,
        message: "Fill a valid number",
      };

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        _count: { select: { transaction: { where: { returned: false } } } },
      },
    });
    if (!book) return { success: false, message: "Book not found" };

    if (amount < book._count.transaction)
      return {
        success: false,
        message: "The book is borrowed more than its amount",
      };

    const duplicateBook = await prisma.book.findFirst({
      where: { title, author, NOT: { id } },
    });
    if (duplicateBook)
      return {
        success: false,
        message: "Book is already exist. Update it to add the amount",
      };

    await prisma.book.update({
      where: { id },
      data: { title, author, page, amount },
    });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function deleteBook(id: string): Promise<ApiType> {
  try {
    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) return { success: false, message: "Book not found" };

    const isBorrowed = await prisma.transaction.findFirst({
      where: { bookId: book.id, returned: false },
      include: { user: true },
    });

    if (isBorrowed)
      return {
        success: false,
        message: "Book is currently borrowed by " + isBorrowed.user.email,
      };

    await prisma.book.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
