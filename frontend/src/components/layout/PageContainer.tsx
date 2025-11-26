import { cn } from "@/lib/utils";

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export function PageContainer({ children, className, ...props }: PageContainerProps) {
    return (
        <div
            className={cn("container mx-auto py-8 min-h-[calc(100vh-8rem)]", className)}
            {...props}
        >
            {children}
        </div>
    );
}
