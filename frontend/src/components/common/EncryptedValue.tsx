import { Lock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface EncryptedValueProps {
    label?: string;
    value?: string | number | bigint | null;
    hasValue?: boolean;
    isDecrypted?: boolean;
    className?: string;
}

export function EncryptedValue({ value, hasValue = false, isDecrypted = false, className }: EncryptedValueProps) {
    // If we have a decrypted value, show it
    if (isDecrypted && value !== undefined && value !== null) {
        return (
            <div className={cn("flex items-center gap-2", className)}>
                <ShieldCheck className="h-5 w-5 text-accent-500" />
                <span>{typeof value === 'bigint' ? value.toLocaleString() : value}</span>
            </div>
        );
    }

    // Show encrypted placeholder
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-primary-200/50 to-secondary-200/50 px-4 py-2">
                <div className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-primary-600" />
                    <span className="font-mono text-primary-700 blur-[3px] select-none">
                        {hasValue ? "████████" : "0"}
                    </span>
                </div>
            </div>
            <span className="text-sm text-muted-foreground">
                {hasValue ? "Encrypted" : "No balance"}
            </span>
        </div>
    );
}
