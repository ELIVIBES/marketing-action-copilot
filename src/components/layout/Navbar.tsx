import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/services/auth/authService";

export function Navbar() {
  const { user } = useAuth();

  return (
    <header className="border-b border-border bg-background">
      <div className="container flex h-14 items-center justify-between">
        <span className="text-sm font-semibold tracking-tight">
          Marketing Action Copilot
        </span>
        <div className="flex items-center gap-3">
          {user?.email && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user.email}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={() => signOut()}>
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
