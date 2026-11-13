export function ComingSoon({
  title,
  chapter,
}: {
  title: string;
  chapter: string;
}) {
  return (
    <div className="rounded-xl border border-dashed p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">
        Nothing here yet. You build this page in {chapter}.
      </p>
    </div>
  );
}
