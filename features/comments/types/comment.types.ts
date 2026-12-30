export type CommentableType = "course" | "podcast" | "book" | "song";

export interface CommentItem {
  id: number;
  body: string;
  commentableType: CommentableType;
  commentableId: number;
  parentId: number | null;
  isApproved: boolean;
  createdAt: string;
  user: {
    id: number;
    fullName: string;
    avatarUrl: string | null;
  };
  replies?: CommentItem[];
}
