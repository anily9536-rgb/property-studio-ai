
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (req.headers.origin !== 'https://property-studio-ai-nine.vercel.app') {
    return res.status(403).json({ error: 'Invalid website origin' });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: 'ElevenLabs API key Vercel mein nahi mili.'
    });
  }

  try {
    const response = await fetch(
      'https://api.elevenlabs.io/v1/single-use-token/batch_scribe',
      {
        method: 'POST',
        headers: { 'xi-api-key': apiKey }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.token) {
      return res.status(response.status || 502).json({
        error: data.detail?.message || data.detail || 'ElevenLabs token error'
      });
    }

    return res.status(200).json({ token: data.token });

  } catch (error) {
    return res.status(500).json({
      error: error.message || 'Token request failed'
    });
  }
};
