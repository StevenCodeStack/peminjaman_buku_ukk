import { getBorrowBook } from "@/backend/book";
import BorrowBookGrid from "@/components/myUI/Table/BorrowBookGrid";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getBorrowBook(search);
  if (!response.success)
    return <div className="">Failed to fetch {response.message}</div>;
  return (
    <div>
      <BorrowBookGrid data={response.data} />
    </div>
  );
};

export default page;
