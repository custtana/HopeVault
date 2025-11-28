import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
    className?: string;
    message?: string;
}

export function LoadingState({ className, message = "Loading..." }: LoadingStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center gap-4 py-12", className)}>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">{message}</p>
        </div>
    );
}
