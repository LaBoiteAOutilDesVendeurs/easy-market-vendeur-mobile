import { User } from "../../../types";

export type LoginResult = {
  data: User;
  token: string;
};

export type AuthFormData = {
  email: string;
  password: string;
};

export type RegisterFormData = Partial<
  User & {
    password: string;
    password_confirm: string;
  }
>;

export type ForgetPasswordFormData = {
  email: string;
};

export type ForgetPasswordPhoneFormData = {
  telephone: string;
};

export type ResetPasswordFormData = {
  email: string;
  code: string;
  new_password: string;
  new_password_confirm: string;
};

export type VerifyTokenReister = {
  email: string;
  qrcode: string;
};
export type ChangePasswordFromData = {
  old_password: string;
  new_password: string;
  new_password_confirm: string;
};
