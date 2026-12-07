import { Truck } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-eze-dark text-white">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium tracking-wide sm:text-sm">
        <Truck className="h-4 w-4 text-eze-mint" aria-hidden />
        <span>Express Same-Day Delivery in Peshawar • Cash on Delivery Available</span>
      </p>
    </div>
  );
}
