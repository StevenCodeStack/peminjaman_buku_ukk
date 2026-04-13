"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import {
  ApiType,
  GetReturnConfirmationHistoryType,
  GetReturnConfirmationType,
} from "@/types";

export async function getReturnConfirmation(
  search: string,
): Promise<ApiType<GetReturnConfirmationType[]>> {
  try {
    const data = await prisma.returnConfirmation.findMany({
      where: {
        transaction: {
          OR: [
            { book: { title: { contains: search } } },
            { book: { author: { contains: search } } },
            { user: { name: { contains: search } } },
            { user: { email: { contains: search } } },
          ],
        },
        confirm: null,
      },
      include: { transaction: { include: { book: true, user: true } } },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
export async function createReturnConfirmation(
  transactionId: string,
): Promise<ApiType> {
  const user = await auth();
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });
    if (!transaction)
      return { success: false, message: "Transaction not found" };

    if (transaction.userId !== user.id)
      return { success: false, message: "Forbidden" };

    const duplicateReturnConfirmation =
      await prisma.returnConfirmation.findFirst({
        where: { transactionId, confirm: null },
      });
    if (duplicateReturnConfirmation)
      return { success: false, message: "Requst is on pending" };

    await prisma.returnConfirmation.create({
      data: { transaction: { connect: { id: transactionId } } },
    });
    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}

export async function getReturnConfirmationHistory(
  search: string = "",
): Promise<ApiType<GetReturnConfirmationHistoryType[]>> {
  try {
    const data = await prisma.returnConfirmation.findMany({
      where: {
        confirm: { not: null },
        OR: [
          { transaction: { book: { title: { contains: search } } } },
          { transaction: { book: { author: { contains: search } } } },
          { transaction: { user: { name: { contains: search } } } },
          { transaction: { user: { email: { contains: search } } } },
          { admin: { name: { contains: search } } },
          { admin: { email: { contains: search } } },
        ],
      },
      include: {
        transaction: { include: { book: true, user: true } },
        admin: true,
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

export async function confirmReturnConfirmation(
  returnConfirmationId: string,
  confirm: boolean,
): Promise<ApiType> {
  const user = await auth();
  try {
    const returnConfirmation = await prisma.returnConfirmation.findUnique({
      where: { id: returnConfirmationId },
      include: { transaction: true },
    });
    if (!returnConfirmation)
      return { success: false, message: "Return Confirmation Not Found" };

    if (user.type !== "admin") return { success: false, message: "Forbidden" };

    await prisma.$transaction(async (tx) => {
      await tx.returnConfirmation.update({
        where: { id: returnConfirmationId },
        data: {
          confirm,
          confirmedAt: new Date(),
          admin: { connect: { id: user.id } },
        },
      });
      if (confirm) {
        await tx.transaction.update({
          where: { id: returnConfirmation.transaction.id },
          data: {
            returnedAt: new Date(),
            returned: true,
          },
        });
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof Error)
      return { success: false, message: error.message };
    else return { success: false, message: "Unexpected Error" };
  }
}
