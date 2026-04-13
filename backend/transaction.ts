"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import { ApiType, GetMyBorrowedBookType, GetTransactionType } from "@/types";

type CreateTransactionType = {
  bookId: string;
  userId: string;
};

export async function getTransaction(
  search: string,
): Promise<ApiType<GetTransactionType[]>> {
  try {
    const data = await prisma.transaction.findMany({
      where: {
        returned: false,
        OR: [
          { book: { title: { contains: search } } },
          { book: { author: { contains: search } } },
          { user: { name: { contains: search } } },
          { user: { email: { contains: search } } },
        ],
      },
      include: { book: true, user: true },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function getTransactionHistory(
  search: string,
): Promise<ApiType<GetTransactionType[]>> {
  try {
    const data = await prisma.transaction.findMany({
      where: {
        returned: true,
        OR: [
          { book: { title: { contains: search } } },
          { book: { author: { contains: search } } },
          { user: { name: { contains: search } } },
          { user: { email: { contains: search } } },
        ],
      },
      include: { book: true, user: true },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function createTransaction({
  bookId,
  userId,
}: CreateTransactionType): Promise<ApiType> {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, message: "User not found" };

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return { success: false, message: "Book not found" };

    const duplicateTransaction = await prisma.transaction.findFirst({
      where: { userId: user.id, bookId: book.id, returned: false },
    });

    if (duplicateTransaction)
      return {
        success: false,
        message: "User is currently borrowing this book",
      };

    await prisma.transaction.create({
      data: {
        book: { connect: { id: book.id } },
        user: { connect: { id: user.id } },
      },
    });
    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function borrowBook(bookId: string): Promise<ApiType> {
  const user = await auth();
  try {
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        _count: { select: { transaction: { where: { returned: false } } } },
      },
    });
    if (!userData!.confirmed)
      return {
        success: false,
        message:
          "User is not confirmed yet. Message our admin to verify your account",
      };

    if (userData!._count.transaction >= 3)
      return {
        success: false,
        message: "You have borrowed 3 books. Return one to borrow another",
      };
    const book = await prisma.book.findUnique({
      where: { id: bookId },
      include: {
        _count: { select: { transaction: { where: { returned: false } } } },
      },
    });
    if (!book) return { success: false, message: "Book not found" };

    if (book._count.transaction >= book.amount)
      return { success: false, message: "Not available" };

    await prisma.transaction.create({
      data: {
        user: { connect: { id: user.id } },
        book: { connect: { id: bookId } },
      },
    });
    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function updateTransaction({
  id,
  bookId,
  userId,
  returned,
}: CreateTransactionType & {
  id: string;
  returned: boolean;
}): Promise<ApiType> {
  const admin = await auth();
  try {
    const transaction = await prisma.transaction.findUnique({ where: { id } });
    if (!transaction)
      return { success: false, message: "Transaction not found" };

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, message: "User not found" };

    const book = await prisma.book.findFirst({ where: { id: bookId } });
    if (!book) return { success: false, message: "Book not found" };

    const duplicateTransaction = await prisma.transaction.findFirst({
      where: { userId: user.id, bookId: book.id, returned: false, NOT: { id } },
    });

    if (duplicateTransaction && returned === false)
      return {
        success: false,
        message: "User is currently borrowing this book",
      };

    await prisma.$transaction(async (tx) => {
      const data = await tx.transaction.update({
        where: { id },
        data: {
          book: { connect: { id: book.id } },
          user: { connect: { id: user.id } },
          returned,
          returnedAt: returned ? new Date() : null,
        },
        include: { returnconfirmation: { where: { confirm: null } } },
      });
      if (returned) {
        for (const confirmation of data.returnconfirmation) {
          await tx.returnConfirmation.update({
            where: { id: confirmation.id },
            data: {
              confirm: true,
              confirmedAt: new Date(),
              admin: { connect: { id: admin.id } },
            },
          });
        }
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function deleteTransaction(id: string): Promise<ApiType> {
  try {
    const transaction = await prisma.transaction.findUnique({ where: { id } });
    if (!transaction)
      return { success: false, message: "Transaction not found" };

    await prisma.transaction.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function getMyBorrowedBook(
  search: string = "",
): Promise<ApiType<GetMyBorrowedBookType[]>> {
  const user = await auth();
  try {
    console.log(search);
    const data = await prisma.transaction.findMany({
      where: {
        OR: [
          { book: { title: { contains: search } } },
          { book: { author: { contains: search } } },
        ],
        userId: user.id,
        returned: false,
      },
      include: {
        book: true,
        returnconfirmation: {
          where: { confirm: null },
          orderBy: { createdAt: "desc" },
        },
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
