"use server";

import { registerUser, sendOtp, verifyOtp, resetPassword } from "@/lib/billy-sdk";

export async function registerAction(data: {
  name: string;
  email: string;
  password: string;
  razon_social: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    await registerUser(data);
    return { success: true };
  } catch {
    return { success: false, error: "No pudimos crear tu cuenta. Verifica que el correo no esté ya registrado." };
  }
}

export async function requestOtpAction(
  email: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await sendOtp(email);
    return { success: true };
  } catch {
    return { success: false, error: "No encontramos una cuenta con ese correo." };
  }
}

export async function verifyOtpAction(
  email: string,
  code: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await verifyOtp(email, code);
    if (!res.message?.toLowerCase().includes("verified")) {
      return { success: false, error: "Código incorrecto o expirado." };
    }
    return { success: true };
  } catch {
    return { success: false, error: "Código incorrecto o expirado." };
  }
}

export async function resetPasswordAction(
  email: string,
  otpCode: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await resetPassword(email, otpCode, newPassword);
    return { success: true };
  } catch {
    return { success: false, error: "No pudimos actualizar la contraseña. Intenta el proceso nuevamente." };
  }
}
