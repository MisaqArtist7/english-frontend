"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Reply, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import {
  createComment,
  getApprovedComments,
} from "../services/comment.service";
import type { CommentableType, CommentItem } from "../types/comment.types";

export function CommentsSection({
  commentableType,
  commentableId,
}: {
  commentableType: CommentableType;
  commentableId: number;
}) {
  const { token } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getApprovedComments(commentableType, commentableId).then((items) => {
      if (active) setComments(items);
    });
    return () => {
      active = false;
    };
  }, [commentableType, commentableId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    if (!token) {
      setStatusMsg("برای ثبت دیدگاه ابتدا وارد حساب کاربری شوید.");
      return;
    }
    if (!body.trim()) return;

    setSubmitting(true);
    try {
      await createComment(token, {
        commentableType,
        commentableId,
        parentId: replyTo?.id,
        body: body.trim(),
      });
      setBody("");
      setReplyTo(null);
      setStatusMsg(
        "دیدگاه شما با موفقیت ثبت شد و پس از تایید ادمین نمایش داده می‌شود.",
      );
    } catch (err) {
      setStatusMsg(
        err instanceof ApiError ? err.message : "خطا در ثبت دیدگاه.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageCircle className="size-5 text-primary" />
          دیدگاه‌ها و پرسش‌ها ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-3">
          {replyTo && (
            <div className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2 text-xs">
              <span>در حال پاسخ به: {replyTo.user.fullName}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="text-primary hover:underline"
              >
                لغو پاسخ
              </button>
            </div>
          )}

          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="دیدگاه یا سوال خود را بنویسید..."
            className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
          />

          {statusMsg && (
            <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-foreground">
              {statusMsg}
            </p>
          )}

          <Button type="submit" size="sm" disabled={submitting} className="gap-1.5">
            <Send className="size-3.5" />
            {submitting ? "در حال ارسال..." : "ارسال دیدگاه"}
          </Button>
        </form>

        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  {comment.user.fullName}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(comment.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setReplyTo(comment)}
                    className="gap-1 text-primary"
                  >
                    <Reply className="size-3" />
                    پاسخ
                  </Button>
                </div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {comment.body}
              </p>

              {comment.replies && comment.replies.length > 0 && (
                <div className="space-y-2 border-r-2 border-primary/30 pr-4">
                  {comment.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-lg bg-card p-3 text-xs"
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-bold text-foreground">
                          {reply.user.fullName}
                        </span>
                        <span className="text-muted-foreground">
                          {new Date(reply.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                      </div>
                      <p className="leading-6 text-muted-foreground">
                        {reply.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
