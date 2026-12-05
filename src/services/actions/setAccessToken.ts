"use server";

import { authKey } from "@/constant/authkey";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const setAccessToken = async (
  token: string,
  option?: { redirect?: string }
) => {
  const cookieStore = await cookies();

  cookieStore.set(authKey, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  if (option?.redirect) {
    redirect(option.redirect);
  }
};
