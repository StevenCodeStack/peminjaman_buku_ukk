import { getBook } from "@/backend/book";
import BookForm from "@/components/myUI/Form/BookForm";
import BookTable from "@/components/myUI/Table/BookTable";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getBook(search);

  if (!response.success) return <div className="">Failed to fetch</div>;
  return (
    <div className="flex min-w-0 flex-col">
      <BookForm />
      <BookTable data={response.data} />
    </div>
  );
};

export default page;
