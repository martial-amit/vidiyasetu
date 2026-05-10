import { SettingsClient } from "./settings-client";

export const metadata = { title: "Settings · Admin" };

export default async function SettingsPage() {
  return <SettingsClient />;
}
