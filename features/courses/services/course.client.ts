import { siteConfig } from "@/config/site";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { ApiErrorResponse, ApiResponse } from "@/types/common";
import type {
  CourseLesson,
  CreateCoursePayload,
  CreateLessonPayload,
  ManageCourseItem,
  UpdateCoursePayload,
} from "../types/course.types";

export interface UploadedCourseMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export async function uploadCourseMedia(
  token: string,
  file: File,
  kind: "thumbnail" | "video" | "attachment",
): Promise<UploadedCourseMediaResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${siteConfig.apiBaseUrl}/courses/upload?type=${kind}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const payload = (await response.json()) as ApiResponse<UploadedCourseMediaResult>;

  if (!response.ok || !payload.success) {
    const err = payload as ApiErrorResponse;
    throw new ApiError(
      err.message || "خطا در آپلود فایل.",
      response.status,
      err.errors,
    );
  }

  return payload.data;
}

export async function getManageCourses(
  token: string,
  params?: { language?: string; level?: string; status?: string },
) {
  const qs = new URLSearchParams();
  if (params?.language) qs.set("language", params.language);
  if (params?.level) qs.set("level", params.level);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  return apiRequest<ManageCourseItem[]>(`/courses/manage${query}`, {
    token,
  });
}

export async function createCourse(
  token: string,
  payload: CreateCoursePayload,
) {
  return apiRequest<ManageCourseItem>("/courses", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateCourse(
  id: number,
  token: string,
  payload: UpdateCoursePayload,
) {
  return apiRequest<ManageCourseItem>(`/courses/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deleteCourse(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/courses/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function addCourseLesson(
  courseId: number,
  token: string,
  payload: CreateLessonPayload,
) {
  return apiRequest<CourseLesson>(`/courses/${courseId}/lessons`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function deleteCourseLesson(lessonId: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(
    `/courses/lessons/${lessonId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
