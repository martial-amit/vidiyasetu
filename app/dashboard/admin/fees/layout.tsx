import { FeesTabs } from "./tabs";

export const metadata = { title: "Fees · Admin" };

export default function FeesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <FeesTabs />
      {children}
    </div>
  );
}
