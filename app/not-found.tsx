"use client";
import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function page() {
  return (
    <div className="flex h-screen items-center justify-center from-slate-50 to-gray-100 px-4 dark:from-gray-900 dark:to-slate-900">
      <div className="w-full max-w-2xl text-center">
        <h1 className="mb-4 text-8xl font-bold tracking-tighter text-gray-900 md:text-9xl dark:text-gray-100">
          404
        </h1>

        <h2 className="mb-3 text-2xl font-semibold text-gray-800 md:text-3xl dark:text-gray-200">
          Page Not Found
        </h2>

        <p className="mx-auto mb-8 max-w-md text-gray-600 dark:text-gray-400">
          The page you're looking for doesn't exist or has been moved to a
          different location.
        </p>

        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Button
            onClick={() => window.history.back()}
            variant={"ghost"}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-600 py-5 font-medium transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>

          <Link href="/">
            <Button className="inline-flex items-center justify-center gap-2 rounded-lg py-5 font-medium shadow-sm transition-all duration-200 hover:shadow-md">
              <Home className="h-4 w-4" />
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
