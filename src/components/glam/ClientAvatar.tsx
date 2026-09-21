import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { useImageUrl } from "@/lib/storage";

export function ClientAvatar({
  name,
  path,
  size = "md",
  className,
}: {
  name: string;
  path?: string | null | undefined;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const { data: url } = useImageUrl(path);
  const sizes = {
    sm: "size-9 text-[11px]",
    md: "size-12 text-sm",
    lg: "size-16 text-base",
    xl: "size-24 text-2xl",
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-blush font-medium text-primary",
        sizes[size],
        className,
      )}
    >
      {url ? (
        <img src={url} alt={name} className="size-full object-cover" />
      ) : (
        <span>{initials(name) || "?"}</span>
      )}
    </div>
  );
}
