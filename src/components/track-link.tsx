"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent, type TrackEventName } from "@/lib/track-event";

interface TrackLinkProps {
  href: string;
  event: TrackEventName;
  data?: Record<string, unknown>;
  className?: string;
  children: ReactNode;
}

// Enlace que registra el clic. Permite que la portada sea un Server Component.
export function TrackLink({ href, event, data, className, children }: TrackLinkProps) {
  const onClick = () => trackEvent(event, data);
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
