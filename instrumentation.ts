import type { Instrumentation } from "next";

export async function register() {
  // Create the client at server start so its uncaught exception handlers are in place
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogServer } = await import("./lib/posthog-server");
    getPostHogServer();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getPostHogServer } = await import("./lib/posthog-server");
  const posthog = getPostHogServer();
  if (!posthog) return;

  // Link the error to the browser's person using the posthog-js cookie
  let distinctId: string | undefined;
  const cookie = [request.headers.cookie].flat().join("; ");
  const match = cookie.match(/ph_phc_[^=;]+_posthog=([^;]+)/);
  if (match) {
    try {
      const id = JSON.parse(decodeURIComponent(match[1])).distinct_id;
      if (typeof id === "string") distinctId = id;
    } catch {
      // Malformed cookie: capture the error without a distinct id
    }
  }

  await posthog
    .captureExceptionImmediate(error, {
      distinctId,
      properties: {
        route_path: context.routePath,
        route_type: context.routeType,
        request_method: request.method,
      },
    })
    .catch(() => {});
};
