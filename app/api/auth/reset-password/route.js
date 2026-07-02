import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/lib/models/User';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function POST(req) {
  const { token, password } = await req.json();
  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    await dbConnect();
    const user = await User.findOne({ _id: userId, passwordResetToken: token, passwordResetExpires: { $gt: Date.now() } });
    if (!user) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });

    user.password = await bcrypt.hash(password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return NextResponse.json({ message: 'Password reset successfully.' });
  } catch {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
  }
}