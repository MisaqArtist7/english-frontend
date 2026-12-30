import type { Metadata } from "next";
import { GroupChatWorkspace } from "@/features/chat/components/group-chat-workspace";

export const metadata: Metadata = {
  title: "اتاق‌های چت تمرین زبان | وکالین",
  description:
    "چت گروهی تمرین زبان انگلیسی و آلمانی با زبان‌آموزان هم‌سطح، موضوع روزانه و پخش تلفظ صوتی پیام‌ها.",
};

export default function ChatPage() {
  return (
    <div className="mx-auto w-[90%] py-6">
      <GroupChatWorkspace />
    </div>
  );
}
