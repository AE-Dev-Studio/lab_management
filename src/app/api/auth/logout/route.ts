import { NextResponse } from 'next/server';
import { logoutTechnician } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      await logoutTechnician(token);
    }

    const response = NextResponse.json({ success: true });
    
    // Clear session cookie
    response.cookies.set('session_token', '', {
      expires: new Date(0),
      path: '/',
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Logout failed' },
      { status: 500 }
    );
  }
}
