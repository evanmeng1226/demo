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

    const apiKey = process.env.MAILJET_API_KEY;
    const secretKey = process.env.MAILJET_SECRET_KEY;
    const auth = Buffer.from(`${apiKey}:${secretKey}`).toString("base64");
    const fromEmail='evanmeng1226@gmail.com'
    const fromName='aaa'

    const payload = {
      Messages: [
        {
          From: {
            Email: fromEmail,
            Name: fromName
          },
          HTMLPart:
            "<h3>Dear passenger, welcome to Mailjet!</h3><br />May the delivery force be with you!",
          Subject: "Your email flight plan!",
          TextPart:
            "Dear passenger, welcome to Mailjet! May the delivery force be with you!",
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

    // 5. 把结果返回给前端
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