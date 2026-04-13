import { getTransactionHistory } from "@/backend/transaction";
import TransactionHistoryTable from "@/components/myUI/Table/TransactionHistoryTable";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getTransactionHistory(search);
  if (!response.success) return <div className="">{response.message}</div>;
  return (
    <div>
      <TransactionHistoryTable data={response.data} />
    </div>
  );
};

export default page;
