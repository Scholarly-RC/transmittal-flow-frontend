import { Suspense } from "react";
import { QueryParamToast } from "@/components/query-param-toast";

type ToastConfig = {
  fallbackMessage: string;
  kind: "error" | "success";
  queryKey: string;
  title: string;
};

export function QueryParamToasts({ toasts }: { toasts: ToastConfig[] }) {
  if (!toasts.length) {
    return null;
  }

  return (
    <Suspense>
      {toasts.map((toast) => (
        <QueryParamToast
          key={`${toast.queryKey}-${toast.kind}`}
          queryKey={toast.queryKey}
          title={toast.title}
          fallbackMessage={toast.fallbackMessage}
          kind={toast.kind}
        />
      ))}
    </Suspense>
  );
}
