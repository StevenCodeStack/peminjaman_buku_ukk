import { getReturnConfirmationHistory } from "@/backend/returnConfirmation";
import ReturnConfirmationHistoryTable from "@/components/myUI/Table/ReturnConfirmationHistoryTable";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getReturnConfirmationHistory(search);
  if (!response.success) return <div className="">{response.message}</div>;
  return (
    <div>
      <ReturnConfirmationHistoryTable data={response.data} />
    </div>
  );
};

export default page;
