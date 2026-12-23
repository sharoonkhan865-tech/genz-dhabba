import nodemailer from 'nodemailer';

export async function sendOtpEmail(email, otp) {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, '');

  if (!emailUser || !emailPass) {
    console.info(`[Email OTP fallback] To: ${email} | Code: ${otp}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  await transporter.sendMail({
    from: emailUser,
    to: email,
    subject: 'Your Genz Dhabba verification code',
    text: `Your Genz Dhabba verification code is ${otp}. It expires in 10 minutes.`,
  });
}
