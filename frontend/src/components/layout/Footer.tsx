import { Heart } from "lucide-react";

export function Footer() {
    return (
        <footer className="w-full border-t bg-background py-6">
            <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row md:py-0">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Built with</span>
                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                    <span>for privacy-preserving charity</span>
                </div>
                <p className="text-sm text-muted-foreground">
                    © {new Date().getFullYear()} HopeVault. Powered by Zama fhEVM.
                </p>
            </div>
        </footer>
    );
}
