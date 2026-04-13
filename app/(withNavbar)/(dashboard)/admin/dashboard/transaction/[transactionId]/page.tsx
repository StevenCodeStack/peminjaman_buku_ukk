import TransactionForm from "@/components/myUI/Form/TransactionForm";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prismaSingleton";
import { redirect } from "next/navigation";
import React from "react";

const page = async ({
  params,
}: {
  params: Promise<{ transactionId: string }>;
}) => {
  const transactionId = (await params).transactionId;
  const data = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { book: true, user: true },
  });
  const book = await prisma.book.findMany({
    include: {
      _count: { select: { transaction: { where: { returned: false } } } },
    },
  });
  const filteredBook = book.filter((e) => e.amount > e._count.transaction);
  const user = await prisma.user.findMany({
    where: { confirmed: true },
  });
  if (!data) redirect("/404");
  return (
    <div>
      <TransactionForm originalValue={data} user={user} book={filteredBook} />
    </div>
  );
};

export default page;
