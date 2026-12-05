import Cookies from "js-cookie";

export const setCookie = (key: string, value: any, options = {}) => {
  Cookies.set(key, value, {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...options,
  });
};

export const getCookie = (key: string) => {
  return Cookies.get(key);
};

export const removeCookie = (key: string) => {
  Cookies.remove(key);
};
