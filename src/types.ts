import * as v from "valibot";

const StackFrameSchema = v.object({
  filename: v.nullish(v.string()),
  function: v.nullish(v.string()),
  lineno: v.nullish(v.number()),
  colno: v.nullish(v.number()),
  abs_path: v.nullish(v.string()),
  context_line: v.nullish(v.string()),
  in_app: v.nullish(v.boolean()),
  module: v.nullish(v.string()),
});

const StacktraceSchema = v.object({
  frames: v.array(StackFrameSchema),
});

const ExceptionValueSchema = v.object({
  type: v.nullish(v.string()),
  value: v.nullish(v.string()),
  stacktrace: v.nullish(StacktraceSchema),
  mechanism: v.nullish(
    v.object({
      type: v.nullish(v.string()),
      handled: v.nullish(v.boolean()),
    }),
  ),
});

const SentryEventSchema = v.object({
  event_id: v.nullish(v.string()),
  title: v.nullish(v.string()),
  message: v.nullish(v.string()),
  platform: v.nullish(v.string()),
  level: v.nullish(v.string()),
  datetime: v.nullish(v.string()),
  type: v.nullish(v.string()),
  web_url: v.nullish(v.string()),
  url: v.nullish(v.string()),
  issue_url: v.nullish(v.string()),
  issue_id: v.nullish(v.string()),
  metadata: v.nullish(
    v.object({
      type: v.nullish(v.string()),
      value: v.nullish(v.string()),
      filename: v.nullish(v.string()),
    }),
  ),
  exception: v.nullish(
    v.object({
      values: v.array(ExceptionValueSchema),
    }),
  ),
  user: v.nullish(
    v.object({
      id: v.nullish(v.union([v.string(), v.number()])),
      email: v.nullish(v.string()),
      ip_address: v.nullish(v.string()),
      username: v.nullish(v.string()),
    }),
  ),
  request: v.nullish(
    v.object({
      url: v.nullish(v.string()),
      method: v.nullish(v.string()),
      headers: v.nullish(v.array(v.array(v.string()))),
    }),
  ),
  contexts: v.nullish(
    v.object({
      browser: v.nullish(
        v.object({
          name: v.nullish(v.string()),
          version: v.nullish(v.string()),
        }),
      ),
      os: v.nullish(
        v.object({
          name: v.nullish(v.string()),
          version: v.nullish(v.string()),
        }),
      ),
    }),
  ),
  tags: v.nullish(v.array(v.array(v.string()))),
  sdk: v.nullish(
    v.object({
      name: v.nullish(v.string()),
      version: v.nullish(v.string()),
    }),
  ),
});

export const SentryWebhookPayloadSchema = v.object({
  action: v.string(),
  actor: v.object({
    type: v.string(),
    id: v.union([v.string(), v.number()]),
    name: v.string(),
  }),
  data: v.object({
    event: SentryEventSchema,
    triggered_rule: v.nullish(v.string()),
    issue_alert: v.nullish(
      v.object({
        title: v.nullish(v.string()),
        settings: v.nullish(
          v.array(
            v.object({
              name: v.string(),
              value: v.string(),
            }),
          ),
        ),
      }),
    ),
  }),
  installation: v.object({
    uuid: v.string(),
  }),
});
