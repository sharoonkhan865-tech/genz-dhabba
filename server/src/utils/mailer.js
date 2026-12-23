export async function sendOtpEmail(email, otp) {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.EMAIL_USER?.trim();

  if (!apiKey || !senderEmail) {
    console.info(`[Email OTP fallback] To: ${email} | Code: ${otp}`);
    return;
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: 'Genz Dhabba', email: senderEmail },
      to: [{ email }],
      subject: 'Your Genz Dhabba Verification Code',
      htmlContent: `
        <div style="font-family: sans-serif; padding: 16px;">
          <h2>Genz Dhabba Verification</h2>
          <p>Your 6-digit OTP code is:</p>
          <h1 style="letter-spacing: 6px; color: #ea580c;">${otp}</h1>
          <p>This code will expire shortly.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Brevo email error:', errText);
    throw new Error('Failed to send OTP email.');
  }
}