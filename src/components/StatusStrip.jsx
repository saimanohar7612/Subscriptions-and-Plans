import { Activity, BadgeCheck, CalendarClock } from "lucide-react";
import Metric from "./Metric";

export default function StatusStrip({ planCount, activeSubscription }) {
  return (
    <section className="status-strip">
      <Metric icon={<BadgeCheck />} label="Available plans" value={planCount} />
      <Metric icon={<Activity />} label="Current status" value={activeSubscription?.status || "No active plan"} />
      <Metric icon={<CalendarClock />} label="Renewal date" value={activeSubscription?.renewalDate || "Pending"} />
    </section>
  );
}

