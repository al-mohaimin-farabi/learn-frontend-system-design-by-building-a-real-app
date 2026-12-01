import { EmailForm } from "@/components/email-form";

export const metadata = { title: "Your account · Cartwheel" };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Your account</h1>
      <EmailForm />
    </div>
  );
}
