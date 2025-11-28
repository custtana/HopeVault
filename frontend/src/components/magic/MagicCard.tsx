import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

interface MagicCardProps {
    /**
     * @default <div />
     * @type ReactNode
     * @description
     * The content to be displayed inside the card.
     * */
    children?: ReactNode;

    /**
     * @default ""
     * @type string
     * @description
     * The class name to be applied to the card.
     * */
    className?: string;

    /**
     * @default 600
     * @type number
     * @description
     * The width of the gradient.
     * */
    gradientSize?: number;

    /**
     * @default "#262626"
     * @type string
     * @description
     * The color of the gradient.
     * */
    gradientColor?: string;

    /**
     * @default 0.8
     * @type number
     * @description
     * The opacity of the gradient.
     * */
    gradientOpacity?: number;
}

export function MagicCard({
    children,
    className,
    gradientSize = 200,
    gradientColor = "#262626",
    gradientOpacity = 0.8,
}: MagicCardProps) {
    return (
        <div
            className={cn(
                "group relative flex size-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900 border text-black dark:text-white",
                className,
            )}
        >
            <div className="relative z-10">{children}</div>
            <div
                className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background: `radial-gradient(${gradientSize}px circle at var(--mouse-x) var(--mouse-y), ${gradientColor}, transparent 100%)`,
                    opacity: gradientOpacity,
                }}
            />
        </div>
    );
}
