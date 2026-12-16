import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message: string;
  code?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Unable to load module",
  message,
  code,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[20px] border border-[#b42318]/30 bg-[#faf8f3] px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#f7e1df] text-[#b42318]">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="font-serif-editorial text-lg font-medium text-[#13211c]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#68726c]">{message}</p>
      {code && <p className="mt-2 font-mono text-xs text-[#68726c]">Reference: {code}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          <RotateCcw className="h-4 w-4" />
          Try again
        </Button>
      )}
    </div>
  );
}
