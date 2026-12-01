import { EmailForm } from "@/components/email-form";
import { getDictionary } from "@/lib/i18n/dictionary";

// The tab and screen readers name the page in the language of the page.
export async function generateMetadata() {
  const { account } = await getDictionary();
  return { title: account.account.title };
}

export default async function AccountPage() {
  const { account } = await getDictionary();

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {account.account.title}
      </h1>
      <EmailForm />
    </div>
  );
}
