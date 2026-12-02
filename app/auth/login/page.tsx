import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "ورود به حساب کاربری | آکادمی زبان",
};

export default function LoginPage() {
  return <LoginForm />;
}
