import Image from "next/image";
import { Building2 } from "lucide-react";

import { cn } from "@/lib/utils";

export function PropertyImage({
  src,
  alt = "",
  className,
  iconClassName,
}: {
  src?: string;
  alt?: string;
  className?: string;
  iconClassName?: string;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-slate-100", className)}>
        <Image src={src} alt={alt} fill className="object-cover" sizes="400px" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-slate-100 text-slate-400",
        className
      )}
      aria-hidden={alt ? undefined : true}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
    >
      <Building2 className={cn("size-5", iconClassName)} />
    </div>
  );
}
