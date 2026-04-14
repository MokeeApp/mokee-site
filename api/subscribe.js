export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  const API_KEY = process.env.MAILCHIMP_API_KEY;
  const AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID;
  const DC = API_KEY.split('-')[1]; // us1

  const url = `https://${DC}.api.mailchimp.com/3.0/lists/${AUDIENCE_ID}/members`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`anystring:${API_KEY}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email_address: email,
        status: 'subscribed',
        tags: ['mokee-waitlist'],
        merge_fields: {
          SOURCE: 'mokee.app'
        }
      }),
    });

    const data = await response.json();

    if (response.status === 200 || response.status === 201) {
      return res.status(200).json({ success: true });
    } else if (data.title === 'Member Exists') {
      // Already subscribed — still show success
      return res.status(200).json({ success: true });
    } else {
      console.error('Mailchimp error:', data);
      return res.status(500).json({ error: 'Subscription failed' });
    }
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
