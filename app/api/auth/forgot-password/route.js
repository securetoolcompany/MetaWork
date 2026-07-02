import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/lib/models/User';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

export async function POST(req) {
  const { email } = await req.json();
  await dbConnect();

  const user = await User.findOne({ email });
  // Always return success to prevent email enumeration
  if (!user) return NextResponse.json({ message: 'If that email exists, a reset link was sent.' });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

  user.passwordResetToken = token;
  user.passwordResetExpires = Date.now() + 3600000; // 1 hour
  await user.save();

  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;

  const transporter = nodemailer.createTransport({ /* your SMTP config */ });
  await transporter.sendMail({
    to: email,
    subject: 'MetaWork Password Reset',
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 1 hour.</p>`
  });

  return NextResponse.json({ message: 'If that email exists, a reset link was sent.' });
}