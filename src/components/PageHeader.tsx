import { TopBar } from "./TopBar";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return <TopBar title={title} subtitle={subtitle} />;
}
