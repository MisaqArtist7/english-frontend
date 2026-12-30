import type { CefrLevel, Language } from "@/types/common";

export interface ChatRoomItem {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  dailyTopic: string | null;
  language: Language;
  level: CefrLevel;
  isActive: boolean;
}

export interface ChatMessageUser {
  id: number;
  fullName: string;
  avatarUrl: string | null;
  roles: string[];
}

export interface ChatMessageReply {
  id: number;
  body: string;
  userFullName: string;
}

export interface ChatMessageItem {
  id: number;
  roomId: number;
  body: string;
  createdAt: string;
  user: ChatMessageUser;
  replyTo: ChatMessageReply | null;
}
