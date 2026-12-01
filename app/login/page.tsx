import { LoginForm } from "@/components/login-form";

export const metadata = { title: "Log in · Cartwheel" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Log in</h1>
      <p className="text-sm text-muted-foreground">
        Practice account: <code>sam@cartwheel.test</code> with the password{" "}
        <code>cartwheel123</code>. Nothing here is a real account.
      </p>
      <LoginForm />
    </div>
  );
}
