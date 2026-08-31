import { NextResponse } from 'next/server';
import { verifySubscriber } from '@/lib/db';
import { sendWelcomeNewsletterEmail } from '@/lib/mail';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return new Response(
        `<html>
          <head>
            <title>Verification Error - WebFarm Technology</title>
            <style>
              body { font-family: -apple-system, sans-serif; background: #050816; color: white; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
              .card { background: #0f172a; border: 1px solid rgba(255,255,255,0.05); padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); max-width: 400px; }
              h1 { color: #ef4444; margin-top: 0; }
              p { color: #94a3b8; font-size: 14px; line-height: 1.6; }
              a { display: inline-block; margin-top: 20px; background: #2563eb; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>Invalid Token</h1>
              <p>The subscription verification token is missing or has expired.</p>
              <a href="/">Go to Home</a>
            </div>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    const result = await verifySubscriber(tenantId, token);

    if (result.success && result.subscriber) {
      // Send welcome email
      await sendWelcomeNewsletterEmail({
        subscriber_id: result.subscriber.subscriber_id,
        name: result.subscriber.name,
        email: result.subscriber.email
      });

      return new Response(
        `<html>
          <head>
            <title>Subscription Verified - WebFarm Technology</title>
            <style>
              body { font-family: -apple-system, sans-serif; background: #ffffff; color: #0f172a; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
              .card { background: #ffffff; border: 1px solid rgba(0,0,0,0.05); padding: 40px; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.05); max-width: 400px; }
              h1 { color: #22c55e; margin-top: 0; }
              p { color: #475569; font-size: 15px; line-height: 1.6; }
              .id { font-family: monospace; background: #f1f5f9; padding: 8px 12px; border-radius: 6px; font-weight: bold; color: #2563eb; display: inline-block; margin: 10px 0; }
              a { display: inline-block; margin-top: 20px; background: linear-gradient(135deg, #2563eb 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; box-shadow: 0 4px 12px rgba(37,99,235,0.2); }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>Subscription Verified!</h1>
              <p>Thank you for subscribing to WebFarm Technology newsletter. Welcome to our community.</p>
              <div>Subscriber ID:</div>
              <div class="id">${result.subscriber.subscriber_id}</div>
              <br/>
              <a href="/">Return to WebFarm</a>
            </div>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    } else {
      return new Response(
        `<html>
          <head>
            <title>Verification Error - WebFarm Technology</title>
            <style>
              body { font-family: -apple-system, sans-serif; background: #050816; color: white; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
              .card { background: #0f172a; border: 1px solid rgba(255,255,255,0.05); padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); max-width: 400px; }
              h1 { color: #ef4444; margin-top: 0; }
              p { color: #94a3b8; font-size: 14px; line-height: 1.6; }
              a { display: inline-block; margin-top: 20px; background: #2563eb; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>Verification Failed</h1>
              <p>${(result as any).reason || 'Verification token is invalid or has already been used.'}</p>
              <a href="/">Go to Home</a>
            </div>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

  } catch (err) {
    console.error('❌ Error handling GET /api/subscribers/verify:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
