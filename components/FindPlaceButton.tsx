import { MapPinIcon } from "@/components/Icons";
import { getActionLink } from "@/lib/mapLinks";
import type { Recommendation } from "@/lib/schema";

interface FindPlaceButtonProps {
  recommendation: Recommendation;
  item: string;
  searchHint: string;
}

export function FindPlaceButton({
  recommendation,
  item,
  searchHint,
}: FindPlaceButtonProps) {
  const action = getActionLink(recommendation, item, searchHint);
  if (!action) {
    return null;
  }

  return (
    <a
      href={action.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
    >
      <MapPinIcon className="h-[22px] w-[22px] shrink-0" />
      <span>{action.label}</span>
    </a>
  );
}
