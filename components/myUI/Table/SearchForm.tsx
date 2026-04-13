"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { FormEvent, useState } from "react";

const SearchForm = () => {
  const path = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const params = new URLSearchParams(searchParams.toString());

    if (search.trim() !== "") {
      params.set("search", search.trim());
    } else {
      params.delete("search");
    }

    const queryString = params.toString();
    const newUrl = queryString ? `${path}?${queryString}` : path;

    router.push(newUrl);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-3">
        <Button>Search</Button>
        <Input
          className="max-w-65"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
        />
      </div>
    </form>
  );
};

export default SearchForm;
