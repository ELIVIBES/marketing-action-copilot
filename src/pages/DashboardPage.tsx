import { ClipboardList } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Placeholder dashboard. Phase 0 only proves the authenticated shell
 * renders correctly; the real dashboard (business summary, audit status,
 * prioritized recommendations) is built in a later phase.
 */
export function DashboardPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1>Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your marketing situation, at a glance.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
            <CardDescription>
              This is the foundation build. The full dashboard, audit flow,
              and recommendations engine arrive in the next phase.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={ClipboardList}
              title="No business added yet"
              description="Once the business profile flow is built, it will appear here."
            />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
