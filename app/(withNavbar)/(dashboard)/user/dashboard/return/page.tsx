import { getMyBorrowedBook } from "@/backend/transaction";
import ReturnBookGrid from "@/components/myUI/Table/ReturnBookGrid";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getMyBorrowedBook(search);
  if (!response.success)
    return <div className="">Failed to fetch {response.message}</div>;
  return (
    <div>
      <ReturnBookGrid data={response.data} />
    </div>
  );
};

export default page;
