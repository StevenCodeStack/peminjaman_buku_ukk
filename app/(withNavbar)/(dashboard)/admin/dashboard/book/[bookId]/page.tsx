import BookForm from "@/components/myUI/Form/BookForm";
import prisma from "@/lib/prismaSingleton";
import { notFound, redirect } from "next/navigation";

const page = async ({ params }: { params: Promise<{ bookId: string }> }) => {
  const bookId = (await params).bookId;
  const originalValue = await prisma.book.findUnique({ where: { id: bookId } });
  if (!originalValue) {
    redirect("/404");
  }
  return (
    <div>
      <BookForm originalValue={originalValue} />
    </div>
  );
};

export default page;
