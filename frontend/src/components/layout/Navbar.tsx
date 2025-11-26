import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ConnectWallet } from "@/components/common/ConnectWallet";
import { HeartHandshake } from "lucide-react";

export function Navbar() {
    const location = useLocation();

    const navItems = [
        { name: "Campaigns", path: "/campaigns" },
        { name: "My Wallet", path: "/wallet" },
        { name: "About", path: "/about" },
    ];

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 flex h-16 items-center justify-between">
                <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-700">
                    <HeartHandshake className="h-6 w-6" />
                    <span>HopeVault</span>
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-primary",
                                location.pathname === item.path
                                    ? "text-primary"
                                    : "text-muted-foreground"
                            )}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <ConnectWallet />
                </div>
            </div>
        </nav>
    );
}
