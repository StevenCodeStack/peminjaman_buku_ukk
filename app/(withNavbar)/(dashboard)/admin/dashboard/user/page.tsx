import { getUser } from "@/backend/user";
import UserForm from "@/components/myUI/Form/UserForm";
import UserTable from "@/components/myUI/Table/UserTable";
import { auth } from "@/lib/auth";
import React from "react";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ search: string }>;
}) => {
  const search = (await searchParams).search;
  const response = await getUser(search);
  const user = await auth();

  if (!response.success) return <div className="">Failed to fetch</div>;
  return (
    <div>
      <UserForm />
      <UserTable data={response.data} userId={user.id} />
    </div>
  );
};

export default page;
