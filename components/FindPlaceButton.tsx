import { MapPinIcon } from "@/components/Icons";
import { PRIMARY_BUTTON_CLASS } from "@/components/ui";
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
      className={`${PRIMARY_BUTTON_CLASS} whitespace-nowrap`}
    >
      <MapPinIcon className="h-[22px] w-[22px] shrink-0" />
      <span>{action.label}</span>
    </a>
  );
}
