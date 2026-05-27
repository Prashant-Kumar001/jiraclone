export default function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="px-6 py-4 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} JiraClone</p>

        <div className="flex gap-4">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </div>
    </footer>
  );
}
