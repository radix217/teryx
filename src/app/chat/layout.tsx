import type { Metadata } from "next";
import Sidebar from "../../components/chat/Sidebar";
import { ChatsProvider } from "../../stores/chat";

export const metadata: Metadata = {
  title: "Chat",
};

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ChatsProvider>
      <div className="grid h-screen sm:grid-cols-[260px_1fr] grid-cols-1 bg-surface-dark">
        <aside className="hidden sm:flex flex-col gap-3 border-r border-surface-dark bg-surface-dark px-4 pb-4 pt-0 overflow-y-auto">
          <Sidebar />
        </aside>
        <main className="overflow-hidden rounded-l-xl">{children}</main>
      </div>
    </ChatsProvider>
  );
}
