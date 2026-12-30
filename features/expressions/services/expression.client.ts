import { apiRequest } from "@/lib/api-client";
import type {
  CreateExpressionPayload,
  ExpressionItem,
  UpdateExpressionPayload,
} from "../types/expression.types";

export async function getManageExpressions(token: string) {
  return apiRequest<ExpressionItem[]>("/expressions/manage", { token });
}

export async function createExpression(
  token: string,
  payload: CreateExpressionPayload,
) {
  return apiRequest<ExpressionItem>("/expressions", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateExpression(
  id: number,
  token: string,
  payload: UpdateExpressionPayload,
) {
  return apiRequest<ExpressionItem>(`/expressions/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deleteExpression(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/expressions/${id}`, {
    method: "DELETE",
    token,
  });
}
