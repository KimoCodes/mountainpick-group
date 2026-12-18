import { getSession } from "@/lib/admin-auth";
import { db } from "@/lib/db";

type ActionResult = {
  status?: unknown;
  message?: unknown;
};

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

function redirectPath(error: unknown): string | null {
  if (!error || typeof error !== "object" || !("digest" in error)) return null;
  const digest = String(error.digest);
  if (!digest.startsWith("NEXT_REDIRECT;")) return null;
  return digest.split(";")[2] ?? null;
}

function resultError(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const value = result as ActionResult;
  if (value.status !== "error") return null;
  return typeof value.message === "string" ? value.message : "The action returned an error.";
}

async function currentActor() {
  try {
    const session = await getSession();
    if (!session) return null;
    return {
      actorId: session.user.id,
      actorName: session.user.name,
      actorEmail: session.user.email,
    };
  } catch (error) {
    console.error("admin-action-log: session lookup failed", error);
    return null;
  }
}

async function record(action: string, status: "SUCCESS" | "FAILED", error?: string): Promise<void> {
  const actor = await currentActor();
  try {
    await db.adminActionLog.create({
      data: {
        action,
        status,
        actorId: actor?.actorId,
        actorName: actor?.actorName,
        actorEmail: actor?.actorEmail,
        error,
      },
    });
  } catch (logError) {
    console.error("admin-action-log: audit write failed", logError);
  }
}

export async function withAdminActionLog<T>(
  action: string,
  callback: () => Promise<T>,
): Promise<T> {
  try {
    const result = await callback();
    const error = resultError(result);
    await record(action, error ? "FAILED" : "SUCCESS", error ?? undefined);
    return result;
  } catch (error) {
    const path = redirectPath(error);
    if (path) {
      const failed = path === "/admin/login" && action !== "logout";
      await record(action, failed ? "FAILED" : "SUCCESS", failed ? "Redirected to login" : undefined);
      throw error;
    }

    await record(action, "FAILED", errorMessage(error));
    throw error;
  }
}
