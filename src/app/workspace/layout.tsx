import WorkspaceNavigation from "./workspace-navigation";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="of-app-frame">
      <WorkspaceNavigation />
      <div className="of-main-area">{children}</div>
    </div>
  );
}
