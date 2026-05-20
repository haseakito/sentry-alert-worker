import uaBlocker from "@hono/ua-blocker";
import { aiBots } from "@hono/ua-blocker/ai-bots";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { errorHandler, notFoundHandler } from "./middleware";
import { vValidator } from "@hono/valibot-validator";
import { SentryWebhookPayloadSchema } from "./types";
import { HTTPException } from "hono/http-exception";
import { truncate } from "./lib";

type Bindings = {
  DISCORD_WEBHOOK_URL: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use(logger());
app.use(requestId());
app.use(secureHeaders());
app.use(uaBlocker({ blocklist: aiBots }));

app.onError(errorHandler);
app.notFound(notFoundHandler);

app.post("/", vValidator("json", SentryWebhookPayloadSchema), async (c) => {
  const { data } = c.req.valid("json");

  const {
    title,
    message,
    platform,
    level,
    metadata,
    web_url,
    datetime,
    user,
    request,
    exception,
    contexts,
  } = data.event;

  const type = metadata?.type || "Error";
  const errorValue = metadata?.value || message || "No error message provided";
  const projectUrl = web_url || "No link";

  const stackFrame = exception?.values?.[0]?.stacktrace?.frames?.slice(-1)[0];
  const file = stackFrame?.filename || "unknown";
  const func = stackFrame?.function || "anonymous";
  const line = stackFrame?.lineno || "?";
  const col = stackFrame?.colno || "?";

  const browser = contexts?.browser?.name || "unknown";
  const os = contexts?.os?.name || "unknown";
  const userId = user?.id || "unknown";
  const url = request?.url || "N/A";

  try {
    // Format Discord embed with proper validation
    const content = {
      content: `**Sentry Exception**`,
      embeds: [
        {
          title: truncate(title || "Sentry Alert", 256),
          description: truncate(`**${type}:** ${errorValue}`, 4096),
          url: projectUrl !== "No link" ? projectUrl : undefined,
          color: 15158332,
          fields: [
            {
              name: "Level",
              value: truncate(level || "unknown", 1024),
              inline: true,
            },
            {
              name: "Platform",
              value: truncate(platform || "unknown", 1024),
              inline: true,
            },
            { name: "Browser", value: truncate(browser, 1024), inline: true },
            { name: "OS", value: truncate(os, 1024), inline: true },
            { name: "User ID", value: userId, inline: true },
            { name: "Request URL", value: truncate(url, 1024), inline: false },
            {
              name: "Location",
              value: truncate(`${file} in ${func} (${line}:${col})`, 1024),
              inline: false,
            },
          ],
          timestamp: datetime
            ? new Date(datetime).toISOString()
            : new Date().toISOString(),
          footer: {
            text: "Sentry → Discord via Cloudflare Worker",
          },
        },
      ],
    };

    const webhook = c.env.DISCORD_WEBHOOK_URL;

    const resp = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(content),
    });

    if (!resp.ok) {
      const errorText = await resp.text();

      if (resp.status === 429) {
        const retryAfter = resp.headers.get("Retry-After") || "unknown";
        console.warn(`Discord rate limited. Retry after: ${retryAfter}s`);
        return c.text(
          `Discord rate limited. Please retry after ${retryAfter} seconds`,
          429,
        );
      }

      return c.text(
        `Failed to send Discord message: ${resp.status} ${errorText}`,
        500,
      );
    }
    return c.text("Sent Sentry alert to Discord successfully!");
  } catch (error) {
    console.error("Error while processing request: ", error);
    throw new HTTPException(500, { message: "Internal Server Error" });
  }
});

export default app;
