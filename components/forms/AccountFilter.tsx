"use client";

import { useGetAccountsQuery } from "@/rtk/accountSlice";
import { useQueryState } from "nuqs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useMounted } from "@/hooks/use-mounted";
import { useEffect } from "react";
import { Skeleton } from "../ui/skeleton";

export function AccountFilter() {
  const { data: accounts, isLoading } = useGetAccountsQuery();
  const [storedAccount, setStoredAccount] = useLocalStorage(
    "selected-account",
    "All"
  );
  const [account, setAccount] = useQueryState("acc", { history: "push" });

  const mounted = useMounted();

  useEffect(() => {
    if (mounted && !account && storedAccount && storedAccount !== "All") {
      setAccount(storedAccount);
    }
  }, [mounted, account, storedAccount, setAccount]);

  const handleValueChange = (value: string) => {
    const newAccount = value === "All" ? null : value;
    setAccount(newAccount);
    setStoredAccount(value);
  };

  if (!mounted) {
    return <Skeleton className="w-[180px] h-10" />;
  }

  const selectedAccount = account || "All";

  return (
    <Select
      value={selectedAccount}
      onValueChange={handleValueChange}
      disabled={isLoading}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select an account" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="All">All Accounts</SelectItem>
        {accounts?.map((acc) => (
          <SelectItem key={acc.id} value={acc.name}>
            {acc.name.length > 20 ? acc.name.slice(0, 17) + "..." : acc.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
