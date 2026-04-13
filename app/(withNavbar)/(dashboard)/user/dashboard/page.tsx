import UserDashboard from "@/components/myUI/dashboard/UserDashboard";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import { redirect } from "next/navigation";

export default async function UserPage() {
  // Check if user is logged in
  const user = await auth();
  if (!user) {
    redirect("/login");
  }

  // Fetch user's dashboard data
  const [
    currentBorrowings,
    borrowingHistory,
    pendingReturns,
    approvedReturns,
    rejectedReturns,
    overdueCount,
    totalBorrowed,
    favoriteBooks,
    recentActivity,
    availableBooksCount,
  ] = await Promise.all([
    // Current active borrowings (not returned)
    prisma.transaction.findMany({
      where: {
        userId: user.id,
        returned: false,
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            page: true,
          },
        },
      },
      orderBy: { expiredDate: "asc" },
    }),

    // Borrowing history (returned books)
    prisma.transaction.findMany({
      where: {
        userId: user.id,
        returned: true,
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            page: true,
          },
        },
        returnconfirmation: {
          where: { confirm: true },
          take: 1,
          include: { admin: { select: { name: true } } },
        },
      },
      orderBy: { returnedAt: "desc" },
      take: 10,
    }),

    // Pending return requests
    prisma.returnConfirmation.count({
      where: {
        transaction: { userId: user.id },
        confirm: null,
      },
    }),

    // Approved return requests
    prisma.returnConfirmation.count({
      where: {
        transaction: { userId: user.id },
        confirm: true,
      },
    }),

    // Rejected return requests
    prisma.returnConfirmation.count({
      where: {
        transaction: { userId: user.id },
        confirm: false,
      },
    }),

    // Overdue count
    prisma.transaction.count({
      where: {
        userId: user.id,
        returned: false,
        expiredDate: { lt: new Date() },
      },
    }),

    // Total books borrowed (all time)
    prisma.transaction.count({
      where: { userId: user.id },
    }),

    // Favorite books (most borrowed)
    prisma.transaction
      .groupBy({
        by: ["bookId"],
        where: { userId: user.id },
        _count: { bookId: true },
        orderBy: { _count: { bookId: "desc" } },
        take: 5,
      })
      .then(async (grouped) => {
        const books = await Promise.all(
          grouped.map(async (g) => {
            const book = await prisma.book.findUnique({
              where: { id: g.bookId },
              select: { id: true, title: true, author: true },
            });
            return {
              ...book,
              borrowCount: g._count.bookId,
            };
          }),
        );
        return books;
      }),

    // Recent activity (last 5 transactions)
    prisma.transaction.findMany({
      where: { userId: user.id },
      include: {
        book: { select: { title: true, author: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),

    // Available books count (for recommendation)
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
  ]);

  const userData = {
    user,
    currentBorrowings,
    borrowingHistory,
    pendingReturns,
    approvedReturns,
    rejectedReturns,
    overdueCount,
    totalBorrowed,
    favoriteBooks,
    recentActivity,
    availableBooksCount,
  };

  return <UserDashboard userData={userData} />;
}
