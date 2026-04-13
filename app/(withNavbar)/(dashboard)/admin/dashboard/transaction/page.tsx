import { getTransaction } from "@/backend/transaction";
import TransactionForm from "@/components/myUI/Form/TransactionForm";
import TransactionTable from "@/components/myUI/Table/TransactionTable";
import prisma from "@/lib/prismaSingleton";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getTransaction(search);
  if (!response.success)
    return <div className="">Failed to fetch {response.message}</div>;

  const book = await prisma.book.findMany({
    include: {
      _count: { select: { transaction: { where: { returned: false } } } },
    },
  });
  const filteredBook = book.filter((e) => e.amount > e._count.transaction);
  const user = await prisma.user.findMany({
    where: { confirmed: true },
  });
  return (
    <div>
      <TransactionForm user={user} book={filteredBook} />
      <TransactionTable data={response.data} />
    </div>
  );
};

export default page;
