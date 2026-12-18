import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
      <h1 className="text-lg font-medium">That link didn&apos;t work</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        It may have expired, been used already, or been opened in a different
        browser. If your email is already confirmed, you can log in.
      </p>
      <Link href="/login" className="text-sm underline">
        Go to log in
      </Link>
    </main>
  );
}
