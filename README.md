# **Sentry Alert Worker**

A Cloudflare Worker that forwards Sentry error notifications to Discord channels via webhooks.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Discord Embed Format](#discord-embed-format)
- [Troubleshooting](#troubleshooting)

## **Overview**

This serverless function receives Sentry webhook payloads and transforms them into rich Discord embeds, providing real-time error notifications directly in your Discord server.

## **Features**

- Real-time **Sentry error notifications** in Discord
- Rich embeds with error details, stack traces, and metadata
- Serverless deployment on Cloudflare Workers

## **Getting Started**

### **1. Create Discord Webhook**

1. Go to your Discord server settings
2. Navigate to **Integrations** → **Webhooks**
3. Click **New Webhook**
4. Choose the channel for notifications
5. Copy the webhook URL

### **2. Deploy to Cloudflare Workers**

1. Clone this repository
2. Install dependencies:

   ```bash
   bun install
   ```

3. Set your environment variable:

   ```bash
   wrangler secret put DISCORD_WEBHOOK_URL
   ```

   Paste your Discord webhook URL when prompted

4. Deploy:

   ```bash
   bun run deploy
   ```

### **3. Configure Sentry**

1. In your Sentry project, go to **Settings** → **Integrations**
2. Add a **Webhook** integration
3. Set the webhook URL to your deployed Cloudflare Worker URL
4. Configure which events trigger notifications

## **Environment Variables**

| Variable              | Description                                   |
| --------------------- | --------------------------------------------- |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL for sending notifications |

## **Discord Embed Format**

The webhook creates rich embeds containing:

- **Error Title** - Sentry event title
- **Error Type & Message** - Exception type and description
- **Metadata Fields**:
  - Error level (info, warning, error, fatal)
  - Platform (browser, server, mobile)
  - Browser and OS information
  - User ID
  - Request URL
  - Stack trace location (file, function, line)
- **Timestamp** - When the error occurred
- **Direct Link** - Link to Sentry issue page

## **Troubleshooting**

**Discord webhook returns 400 Bad Request:**

- Check that your webhook URL is correct
- Verify the Discord channel still exists
- Ensure embed content doesn't exceed Discord limits

**Sentry webhook not triggering:**

- Verify the webhook URL in Sentry settings
- Check Sentry project's webhook integration configuration
- Review Cloudflare Workers logs for incoming requests

**Worker deployment fails:**

- Ensure `DISCORD_WEBHOOK_URL` environment variable is set
- Check `wrangler.toml` configuration
- Verify Cloudflare Workers account permissions
