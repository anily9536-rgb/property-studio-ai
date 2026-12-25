
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Verify that request comes from the same website host
  const origin = req.headers.origin;
  const requestHost = String(req.headers.host || "").toLowerCase();

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();

      if (!requestHost || originHost !== requestHost) {
        return res.status(403).json({
          error: "Invalid website origin"
        });
      }
    } catch {
      return res.status(403).json({
        error: "Invalid website origin"
      });
    }
  }

  // Read API key securely from Vercel environment
  const apiKey = String(
    process.env.ELEVENLABS_API_KEY || ""
  ).trim();

  if (!apiKey) {
    return res.status(500).json({
      error: "ELEVENLABS_API_KEY Vercel mein nahi mili. Environment Variables check karo."
    });
  }

  try {
    const response = await fetch(
      "https://api.elevenlabs.io/v1/single-use-token/batch_scribe",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Accept": "application/json"
        }
      }
    );

    const raw = await response.text();

    let data = {};

    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {
        error: raw || "Invalid ElevenLabs response"
      };
    }

    if (!response.ok) {
      const detail = data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : detail?.message ||
            data?.message ||
            data?.error ||
            "ElevenLabs token request failed.";

      return res.status(response.status).json({
        error: message
      });
    }

    if (
      !data ||
      typeof data.token !== "string" ||
      !data.token.trim()
    ) {
      return res.status(502).json({
        error: "ElevenLabs ne secure token return nahi kiya. API key aur Scribe access check karo."
      });
    }

    return res.status(200).json({
      token: data.token
    });

  } catch (error) {
    console.error("Scribe token error:", error);

    return res.status(502).json({
      error:
        error?.message ||
        "ElevenLabs token service se connection nahi ho paya."
    });
  }
}
