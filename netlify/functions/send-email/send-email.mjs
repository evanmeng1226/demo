const fs = require("node:fs/promises");
const path = require("node:path");

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const { toEmail, toName} = body;

    if (!toEmail || !toName) {
      return new Response(
        JSON.stringify({ error: "缺少必要参数（toEmail、toName）" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = '26660cdeb5ed78a0b196f80ccce25f70';
    const secretKey = '14ed818ffacbb6205cc2331929db242e';
    const auth = Buffer.from(`${apiKey}:${secretKey}`).toString("base64");
    const fromEmail='info@yuanclub.co.nz'
    const fromName='YuanClub'

    function escapeHtml(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function renderTemplate(templateStr, vars) {
      return templateStr.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, key) => {
        if (Object.prototype.hasOwnProperty.call(vars, key) && vars[key] !== undefined && vars[key] !== null) {
          return escapeHtml(vars[key]);
        }
        return match;
      });
    }

    const templatePath = path.join(__dirname,"email-template.html");
    const rawHtml = await fs.readFile(templatePath, "utf8");
    const amountNZD=100;

    const finalHtml = renderTemplate(rawHtml, {
          toName,
          amountNZD
        });

    const payload = {
      // SandboxMode:true,
      Messages: [
        {
          From: {
            Email: fromEmail,
            Name: fromName
          },
          HTMLPart:
            finalHtml,
          Subject: "注册成功",
          To: [
            {
              Email: toEmail,
              Name: toName
            }
          ]
        }
      ]
    };

    const response = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      status: data.status,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "服务器处理失败", details: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};