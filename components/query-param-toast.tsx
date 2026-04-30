"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

type QueryParamToastKind = "error" | "success" | "info" | "warning";

function decodeMessage(message: string) {
  return decodeURIComponent(message.replace(/\+/g, " "));
}

export function QueryParamToast({
  queryKey,
  title,
  fallbackMessage,
  kind = "error",
}: {
  queryKey: string;
  title: string;
  fallbackMessage: string;
  kind?: QueryParamToastKind;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastShown = useRef<string | null>(null);

  const rawMessage = searchParams.get(queryKey);

  useEffect(() => {
    if (!rawMessage) return;
    if (lastShown.current === rawMessage) return;
    lastShown.current = rawMessage;

    const message = decodeMessage(rawMessage) || fallbackMessage;

    if (kind === "success") {
      toast.success(title, { description: message });
    } else if (kind === "info") {
      toast.info(title, { description: message });
    } else if (kind === "warning") {
      toast.warning(title, { description: message });
    } else {
      toast.error(title, { description: message });
    }

    const next = new URLSearchParams(searchParams.toString());
    next.delete(queryKey);
    const href = next.size ? `${pathname}?${next.toString()}` : pathname;
    router.replace(href, { scroll: false });
  }, [
    fallbackMessage,
    kind,
    pathname,
    queryKey,
    rawMessage,
    router,
    searchParams,
    title,
  ]);

  return null;
}
