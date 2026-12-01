import { LoginForm } from "@/components/login-form";
import { getDictionary } from "@/lib/i18n/dictionary";

// The tab and screen readers name the page in the language of the page.
export async function generateMetadata() {
  const { account } = await getDictionary();
  return { title: account.login.title };
}

export default async function LoginPage() {
  const { account } = await getDictionary();
  const { login } = account;

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{login.title}</h1>
      <p className="text-sm text-muted-foreground">
        {login.practiceBefore}
        {/* bdi keeps an email address or a password readable as one unit when it sits inside
            a sentence written in the other direction (Arabic reads right to left). */}
        <bdi>
          <code>sam@cartwheel.test</code>
        </bdi>
        {login.practiceMiddle}
        <bdi>
          <code>cartwheel123</code>
        </bdi>
        {login.practiceAfter}
      </p>
      <LoginForm />
    </div>
  );
}
