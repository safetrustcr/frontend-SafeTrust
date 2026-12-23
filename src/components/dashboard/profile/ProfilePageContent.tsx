"use client";

import dynamic from "next/dynamic";
import { ProfileSettingsSidebar } from "@/components/dashboard/profile/ProfileSettingsSidebar";
import { HostPayoutGuidance } from "@/components/dashboard/profile/HostPayoutGuidance";

const EditProfileForm = dynamic(
  () =>
    import("@/components/dashboard/profile/EditProfileForm").then(
      (mod) => mod.EditProfileForm,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading profile"
        className="h-96 rounded-lg bg-muted motion-safe:animate-pulse"
      />
    ),
  },
);

export function ProfilePageContent() {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm md:flex-row">
      <ProfileSettingsSidebar className="w-full border-b border-border md:w-44 md:shrink-0 md:border-b-0 md:border-r" />
      <div className="min-w-0 flex-1 p-6 lg:p-8">
        <HostPayoutGuidance className="mb-6" />
        <EditProfileForm />
      </div>
    </div>
  );
}
