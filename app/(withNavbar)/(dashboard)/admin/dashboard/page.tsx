import AdminDashboard from "@/components/myUI/dashboard/AdminDashboard";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  // Check if user is admin
  const admin = await auth();
  if (!admin || admin.type !== "admin") {
    redirect("/");
  }

  // Fetch all dashboard data
  const [
    totalBooks,
    totalUsers,
    totalTransactions,
    activeTransactions,
    returnedTransactions,
    pendingReturns,
    approvedReturns,
    rejectedReturns,
    overdueTransactions,
    availableBooksCount,
    borrowedBooksCount,
    recentTransactions,
    popularBooks,
    usersWithMostBorrows,
    monthlyData,
  ] = await Promise.all([
    prisma.book.count(),

    prisma.user.count(),

    prisma.transaction.count(),

    prisma.transaction.count({
      where: { returned: false },
    }),

    prisma.transaction.count({
      where: { returned: true },
    }),

    prisma.returnConfirmation.count({
      where: { confirm: null },
    }),

    prisma.returnConfirmation.count({
      where: { confirm: true },
    }),

    prisma.returnConfirmation.count({
      where: { confirm: false },
    }),

    prisma.transaction.count({
      where: {
        returned: false,
        expiredDate: { lt: new Date() },
      },
    }),

    (async () => {
      const books = await prisma.book.findMany({
        select: {
          amount: true,
          transaction: {
            where: { returned: false },
            select: { id: true },
          },
        },
      });
      const totalCopies = books.reduce((sum, book) => sum + book.amount, 0);
      const activeBorrows = books.reduce(
        (sum, book) => sum + book.transaction.length,
        0,
      );
      return totalCopies - activeBorrows;
    })(),

    // Borrowed books count
    (async () => {
      const books = await prisma.book.findMany({
        select: {
          transaction: {
            where: { returned: false },
            select: { id: true },
          },
        },
      });
      return books.reduce((sum, book) => sum + book.transaction.length, 0);
    })(),

    // Recent transactions (last 10)
    prisma.transaction.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        book: { select: { title: true, author: true } },
        returnconfirmation: {
          where: { confirm: { not: null } },
          take: 1,
          orderBy: { createdAt: "desc" },
          include: { admin: { select: { name: true } } },
        },
      },
    }),

    // Popular books (most borrowed)
    prisma.transaction
      .groupBy({
        by: ["bookId"],
        _count: { bookId: true },
        orderBy: { _count: { bookId: "desc" } },
        take: 5,
      })
      .then(async (grouped) => {
        const books = await Promise.all(
          grouped.map(async (g) => {
            const book = await prisma.book.findUnique({
              where: { id: g.bookId },
              select: { id: true, title: true, author: true, amount: true },
            });
            return {
              ...book,
              borrowCount: g._count.bookId,
            };
          }),
        );
        return books;
      }),

    // Users with most borrows
    prisma.transaction
      .groupBy({
        by: ["userId"],
        _count: { userId: true },
        orderBy: { _count: { userId: "desc" } },
        take: 5,
      })
      .then(async (grouped) => {
        const users = await Promise.all(
          grouped.map(async (g) => {
            const user = await prisma.user.findUnique({
              where: { id: g.userId },
              select: { id: true, name: true, email: true },
            });
            return {
              ...user,
              borrowCount: g._count.userId,
            };
          }),
        );
        return users;
      }),

    // Monthly data for chart (last 6 months)
    (async () => {
      const months = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const nextMonth = new Date(
          now.getFullYear(),
          now.getMonth() - i + 1,
          1,
        );

        const count = await prisma.transaction.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextMonth,
            },
          },
        });

        months.push({
          month: date.toLocaleString("default", { month: "short" }),
          transactions: count,
        });
      }
      return months;
    })(),
  ]);

  const stats = {
    totalBooks,
    totalUsers,
    totalTransactions,
    activeTransactions,
    returnedTransactions,
    pendingReturns,
    approvedReturns,
    rejectedReturns,
    overdueTransactions,
    availableBooks: availableBooksCount,
    borrowedBooks: borrowedBooksCount,
    recentTransactions,
    popularBooks,
    usersWithMostBorrows,
    monthlyData,
  };

  return <AdminDashboard stats={stats} />;
}
