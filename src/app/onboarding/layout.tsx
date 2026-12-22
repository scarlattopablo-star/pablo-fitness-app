import "../dashboard/app.css";
import { fuentesWeb } from "@/lib/fuentes-web";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tema app ${fuentesWeb}`}>{children}</div>;
}
