type AuthShellProps = {
  children: React.ReactNode;
  reverse?: boolean;
};

export function AuthShell({ children, reverse = false }: AuthShellProps) {
  return (
    <div className="auth-page">
      <div className="auth-orb auth-orb-a" aria-hidden />
      <div className="auth-orb auth-orb-b" aria-hidden />
      <div className={`auth-shell${reverse ? " reverse" : ""}`}>{children}</div>
    </div>
  );
}
