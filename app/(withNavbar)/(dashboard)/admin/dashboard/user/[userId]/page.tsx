import UserForm from "@/components/myUI/Form/UserForm";
import prisma from "@/lib/prismaSingleton";
import { redirect } from "next/navigation";
import React from "react";

const page = async ({ params }: { params: Promise<{ userId: string }> }) => {
  const userId = (await params).userId;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/404");
  return (
    <div>
      <UserForm originalValue={user} />
    </div>
  );
};

export default page;
