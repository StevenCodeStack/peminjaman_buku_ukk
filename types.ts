import {
  Book,
  BookA,
  Check,
  CheckCheck,
  Hand,
  Receipt,
  ReceiptCent,
  User,
} from "lucide-react";
import { Prisma } from "./lib/generated/prisma/client";

export const adminLink = [
  { title: "Book Management", link: "/admin/dashboard/book", icon: Book },
  { title: "User Management", link: "/admin/dashboard/user", icon: User },
  {
    title: "Transaction Management",
    link: "/admin/dashboard/transaction",
    icon: Receipt,
  },
  {
    title: "Transaction History",
    link: "/admin/dashboard/transaction/history",
    icon: ReceiptCent,
  },
  {
    title: "Return Confirmation",
    link: "/admin/dashboard/return_confirmation",
    icon: Check,
  },
  {
    title: "Return Confirmation History",
    link: "/admin/dashboard/return_confirmation/history",
    icon: CheckCheck,
  },
];

export const userLink = [
  { title: "Borrow Book", link: "/user/dashboard/borrow", icon: BookA },
  { title: "Return Book", link: "/user/dashboard/return", icon: Hand },
];

export type UserType = {
  id: string;
  name: string;
  email: string;
  confirmed: boolean;
  type: "admin" | "user";
};

export type ApiType<T = undefined> = T extends undefined
  ? { success: true } | { success: false; message: string }
  : { success: true; data: T } | { success: false; message: string };

export type GetBookType = Prisma.bookGetPayload<{
  include: {
    _count: {
      select: { transaction: { where: { returned: false } } };
    };
  };
}>;

export type GetUserType = Prisma.userGetPayload<{
  include: {
    _count: { select: { transaction: { where: { returned: false } } } };
  };
}>;

export type GetTransactionType = Prisma.transactionGetPayload<{
  include: { book: true; user: true };
}>;

export type GetReturnConfirmationType = Prisma.returnConfirmationGetPayload<{
  include: { transaction: { include: { book: true; user: true } } };
}>;

export type GetReturnConfirmationHistoryType =
  Prisma.returnConfirmationGetPayload<{
    include: {
      transaction: { include: { book: true; user: true } };
      admin: true;
    };
  }>;

export type GetMyBorrowedBookType = Prisma.transactionGetPayload<{
  include: { book: true; returnconfirmation: { where: { confirm: null } } };
}>;

export type TableItemTransactionEditType = Prisma.transactionGetPayload<{
  include: { book: true; user: true };
}>;
