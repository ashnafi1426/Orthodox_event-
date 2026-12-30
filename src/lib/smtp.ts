import net from "node:net";
import tls from "node:tls";

export interface SmtpSendOptions {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  timeoutMs?: number;
}

function encodeHeaderUtf8(value: string): string {
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function formatFromHeader(from: string): string {
  const match = /^(.*)<([^>]+)>\s*$/.exec(from.trim());
  if (!match) return from.replace(/^["']+|["']+$/g, "").trim();
  const name = match[1]!.replace(/["']/g, "").trim();
  const addr = match[2]!.trim();
  if (!name) return addr;
  return `${encodeHeaderUtf8(name)} <${addr}>`;
}

function dotStuff(text: string): string {
  return text.replace(/\r?\n/g, "\r\n").replace(/^\./gm, "..");
}

function extractAddress(input: string): string {
  const match = /<([^>]+)>/.exec(input);
  return (match?.[1] ?? input).trim();
}

export function sendSmtpMail(opts: SmtpSendOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeoutMs = opts.timeoutMs ?? 15_000;
    let settled = false;
    let socket: net.Socket | tls.TLSSocket;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      try {
        socket?.destroy();
      } catch {
        // ignore
      }
      reject(err);
    };

    const done = () => {
      if (settled) return;
      settled = true;
      try {
        socket?.end();
      } catch {
        // ignore
      }
      resolve();
    };

    let buffer = "";
    let waitResolve: ((line: string) => void) | null = null;
    let waitReject: ((err: Error) => void) | null = null;
    const queuedLines: string[] = [];

    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const parts = buffer.split("\r\n");
      buffer = parts.pop() ?? "";
      for (const line of parts) {
        if (!line) continue;
        // Multi-line SMTP response ends when char 3 is a space (e.g. "250 OK")
        if (/^\d{3}-/.test(line)) continue;
        if (waitResolve) {
          const r = waitResolve;
          waitResolve = null;
          waitReject = null;
          r(line);
        } else {
          queuedLines.push(line);
        }
      }
    };

    const readResponse = (expectedPrefix: string): Promise<string> =>
      new Promise((res, rej) => {
        const handle = (line: string) => {
          if (!line.startsWith(expectedPrefix)) {
            rej(new Error(`SMTP unexpected response: ${line}`));
          } else {
            res(line);
          }
        };
        const queued = queuedLines.shift();
        if (queued !== undefined) {
          handle(queued);
          return;
        }
        waitResolve = handle;
        waitReject = rej;
      });

    const attachSocket = (s: net.Socket | tls.TLSSocket) => {
      socket = s;
      socket.setTimeout(timeoutMs);
      socket.on("data", onData);
      socket.on("error", (err) => {
        waitReject?.(err);
        fail(err);
      });
      socket.on("timeout", () => {
        const err = new Error("SMTP connection timed out");
        waitReject?.(err);
        fail(err);
      });
    };

    const sendCmd = async (cmd: string, expectedPrefix: string) => {
      socket.write(`${cmd}\r\n`);
      return readResponse(expectedPrefix);
    };

    const runSession = async () => {
      await readResponse("220");
      await sendCmd("EHLO sephelia.local", "250");

      if (!opts.secure) {
        await sendCmd("STARTTLS", "220");
        await new Promise<void>((res, rej) => {
          socket.removeAllListeners("data");
          const upgraded = tls.connect(
            {
              socket,
              servername: opts.host,
            },
            () => res()
          );
          upgraded.once("error", rej);
          attachSocket(upgraded);
        });
        await sendCmd("EHLO sephelia.local", "250");
      }

      await sendCmd("AUTH LOGIN", "334");
      await sendCmd(Buffer.from(opts.user, "utf8").toString("base64"), "334");
      await sendCmd(Buffer.from(opts.pass, "utf8").toString("base64"), "235");

      const fromAddr = extractAddress(opts.from);
      const toAddr = extractAddress(opts.to);

      await sendCmd(`MAIL FROM:<${fromAddr}>`, "250");
      await sendCmd(`RCPT TO:<${toAddr}>`, "250");
      await sendCmd("DATA", "354");

      const toBase64Lines = (str: string) =>
        Buffer.from(str, "utf8")
          .toString("base64")
          .match(/.{1,76}/g)
          ?.join("\r\n") ?? "";

      const baseHeaders = [
        `From: ${formatFromHeader(opts.from)}`,
        `To: ${opts.to}`,
        ...(opts.replyTo ? [`Reply-To: ${opts.replyTo}`] : []),
        `Subject: ${encodeHeaderUtf8(opts.subject)}`,
        "MIME-Version: 1.0",
      ];

      let payload: string;
      if (opts.html) {
        const boundary = `sephelia_${Date.now()}_${Math.random().toString(16).slice(2)}`;
        payload = [
          ...baseHeaders,
          `Content-Type: multipart/alternative; boundary="${boundary}"`,
          "",
          `--${boundary}`,
          "Content-Type: text/plain; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          dotStuff(toBase64Lines(opts.text)),
          "",
          `--${boundary}`,
          "Content-Type: text/html; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          dotStuff(toBase64Lines(opts.html)),
          "",
          `--${boundary}--`,
          ".",
        ].join("\r\n");
      } else {
        payload = [
          ...baseHeaders,
          "Content-Type: text/plain; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          dotStuff(toBase64Lines(opts.text)),
          ".",
        ].join("\r\n");
      }

      await sendCmd(payload, "250");
      await sendCmd("QUIT", "221").catch(() => undefined);
      done();
    };

    const initialSocket = opts.secure
      ? tls.connect({ host: opts.host, port: opts.port, servername: opts.host })
      : net.connect({ host: opts.host, port: opts.port });

    attachSocket(initialSocket);
    void runSession().catch((err) =>
      fail(err instanceof Error ? err : new Error(String(err)))
    );
  });
}
