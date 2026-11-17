import {
  Cloud,
  Github,
  Gamepad2,
  Network,
  CreditCard,
  Server,
  Layers,
  Mail,
  Infinity,
  Sparkles,
} from "lucide-react";
import type { Service } from "@/lib/services";
const genericIcons = {
  network: Network,
  "credit-card": CreditCard,
  server: Server,
  layers: Layers,
  mail: Mail,
  infinity: Infinity,
  sparkles: Sparkles,
};
export default function Brand({
  service,
  small = false,
}: {
  service: Service;
  small?: boolean;
}) {
  const GenericIcon = genericIcons[service.mark as keyof typeof genericIcons];
  return (
    <span
      aria-hidden="true"
      className={`service-logo ${small ? "small" : ""} logo-${service.id}`}
      style={{ color: service.color }}
    >
      {GenericIcon ? (
        <GenericIcon size={small ? 19 : 27} />
      ) : service.mark === "✳" ? (
        <svg
          width={small ? 19 : 31}
          height={small ? 19 : 31}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M16 3v8"
              transform={`rotate(${i * 30} 16 16)`}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="square"
            />
          ))}
        </svg>
      ) : service.mark === "xbox" ? (
        <Gamepad2 size={small ? 19 : 29} />
      ) : service.mark === "github" ? (
        <Github size={small ? 19 : 27} fill="currentColor" />
      ) : service.mark === "microsoft" ? (
        <span className="ms-logo">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : service.mark === "cloud" ? (
        <Cloud size={small ? 22 : 32} fill="currentColor" strokeWidth={1.5} />
      ) : service.mark === "google" ? (
        <Cloud size={small ? 22 : 30} strokeWidth={3} />
      ) : service.mark === "stripe" ? (
        <b>s</b>
      ) : service.mark === "aws" ? (
        <b>
          aws<span>⌣</span>
        </b>
      ) : (
        service.mark
      )}
    </span>
  );
}
