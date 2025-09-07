import ChatView from "../../../components/chat/ChatView";
import { getMessages } from "@/services/db/chatRepository";
import { cookies } from "next/headers";

export default async function ChatByIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jar = await cookies();
  const clientId = jar.get("clientId")?.value ?? "";
  const rows = await getMessages(id, clientId);
  const initialMessages = rows.map((r) => ({ id: r.id, role: r.role, parts: r.contentParts }));
  return <ChatView key={id} chatId={id} initialMessages={initialMessages} />;
}
