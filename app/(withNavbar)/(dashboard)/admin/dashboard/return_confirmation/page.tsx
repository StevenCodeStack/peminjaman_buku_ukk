import { getReturnConfirmation } from "@/backend/returnConfirmation";
import ReturnConfirmationTable from "@/components/myUI/Table/ReturnConfirmationTable";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getReturnConfirmation(search);

  if (!response.success)
    return <div className="">Failed to fetch {response.message}</div>;

  return (
    <div>
      <ReturnConfirmationTable data={response.data} />
    </div>
  );
};

export default page;
