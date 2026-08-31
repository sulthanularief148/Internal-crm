import nodemailer from 'nodemailer';

function getTransporter() {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });
  }
  return null;
}

export async function sendLeadAlert(data: {
  lead_id: string;
  name: string;
  company_name?: string;
  email: string;
  phone?: string;
  country?: string;
  service_required: string;
  budget: string;
  description: string;
}) {
  const smtpUser = process.env.SMTP_USER;
  const transporter = getTransporter();

  const mailSubject = `🚨 [NEW LEAD ${data.lead_id}] ${data.name} - ${data.service_required}`;
  const mailHtml = `
    <div style="font-family: sans-serif; color: #1e293b; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
      <h2 style="color: #2563eb; margin-top: 0;">New WebFarm CRM Lead Logged</h2>
      <p style="font-size: 14px; color: #64748b;">A new project scope or quote proposal request has been recorded.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 6px 0; font-weight: bold; width: 140px;">Lead ID:</td>
          <td style="padding: 6px 0; color: #2563eb; font-family: monospace; font-weight: bold;">${data.lead_id}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Name:</td>
          <td style="padding: 6px 0;">${data.name}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Company:</td>
          <td style="padding: 6px 0;">${data.company_name || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Email:</td>
          <td style="padding: 6px 0;"><a href="mailto:${data.email}">${data.email}</a></td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Phone:</td>
          <td style="padding: 6px 0;">${data.phone || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Country:</td>
          <td style="padding: 6px 0;">${data.country || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Service Required:</td>
          <td style="padding: 6px 0; font-weight: bold;">${data.service_required}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Target Budget:</td>
          <td style="padding: 6px 0; color: #16a34a; font-weight: bold;">${data.budget}</td>
        </tr>
      </table>

      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-weight: bold; font-size: 14px; margin-bottom: 8px;">Scope Requirements:</p>
      <div style="background: #f8fafc; padding: 16px; border-left: 4px solid #2563eb; border-radius: 4px; font-size: 13px; line-height: 1.6; color: #334155;">
        ${data.description.replace(/\n/g, '<br />')}
      </div>

      <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; text-align: center;">
        Configure this lead at <a href="https://webfarmtech.com/admin" target="_blank" style="color: #2563eb;">CRM Console</a>
      </p>
    </div>
  `;

  if (transporter && smtpUser) {
    try {
      await transporter.sendMail({
        from: `"WebFarm CRM Alert" <noreply@webfarmtech.com>`,
        to: 'quotes@webfarmtech.com, sales@webfarmtech.com',
        subject: mailSubject,
        html: mailHtml
      });
      return { success: true };
    } catch (err) {
      console.error('❌ Failed to dispatch SMTP lead alert:', err);
    }
  }

  return { success: true, mocked: true };
}

export async function sendCustomerConfirmation(data: {
  lead_id: string;
  name: string;
  email: string;
  service_required: string;
}) {
  const smtpUser = process.env.SMTP_USER;
  const transporter = getTransporter();

  const mailSubject = `Confirmation: We received your request [${data.lead_id}]`;
  const mailHtml = `
    <div style="font-family: sans-serif; color: #1e293b; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="color: #2563eb; margin: 0;">WebFarm Technology</h2>
        <span style="font-size: 10px; font-weight: bold; color: #64748b; letter-spacing: 2px; text-transform: uppercase;">Solutions Engineering</span>
      </div>
      
      <p style="font-size: 15px; line-height: 1.6;">Hello ${data.name},</p>
      <p style="font-size: 15px; line-height: 1.6;">We have successfully received your project scoping request for <strong>${data.service_required}</strong> and assigned it ticket reference ID: <strong style="font-family: monospace; color: #2563eb;">${data.lead_id}</strong>.</p>
      <p style="font-size: 15px; line-height: 1.6;">Our engineering team is currently auditing your requirements and will reach out to you via email or schedule a video call within one business day.</p>
      
      <div style="background: #eff6ff; border: 1px solid #bfdbfe; padding: 16px; border-radius: 8px; font-size: 14px; margin: 24px 0; color: #1e40af;">
        <strong>Next Steps:</strong>
        <ul style="margin: 8px 0 0 20px; padding: 0;">
          <li>Requirement refinement & technical architecture review.</li>
          <li>Timeline scoping & milestone estimation.</li>
          <li>Complimentary calendar slot scheduling.</li>
        </ul>
      </div>

      <p style="font-size: 15px; line-height: 1.6;">Thank you for choosing WebFarm Technology. Let's build together.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">
        WebFarm Technology Studio, Collectorate Colony, Aminjikarai, Chennai, Greater Chennai, Tamil Nadu 600029 — <a href="mailto:hello@webfarmtech.com" style="color: #2563eb;">hello@webfarmtech.com</a>
      </p>
    </div>
  `;

  if (transporter && smtpUser) {
    try {
      await transporter.sendMail({
        from: `"WebFarm Sales Team" <hello@webfarmtech.com>`,
        to: data.email,
        subject: mailSubject,
        html: mailHtml
      });
      return { success: true };
    } catch (err) {
      console.error('❌ Failed to send customer confirmation:', err);
    }
  }

  return { success: true, mocked: true };
}

export async function sendDoubleOptInVerification(data: {
  subscriber_id: string;
  name: string;
  email: string;
  opt_in_token: string;
}) {
  const smtpUser = process.env.SMTP_USER;
  const transporter = getTransporter();

  // Dynamically resolve absolute site host
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const verifyLink = `${siteUrl}/api/subscribers/verify?token=${data.opt_in_token}`;

  const mailSubject = `Verify your newsletter subscription to WebFarm Technology`;
  const mailHtml = `
    <div style="font-family: sans-serif; color: #1e293b; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
      <h2 style="color: #2563eb; text-align: center; margin-top: 0;">Stay Ahead with Technology</h2>
      <p style="font-size: 15px; line-height: 1.6;">Hello ${data.name},</p>
      <p style="font-size: 15px; line-height: 1.6;">Thank you for subscribing to WebFarm Technology updates. Please verify your email address to confirm your subscription and join our community.</p>
      
      <div style="text-align: center; margin: 32px 0;">
        <a href="${verifyLink}" style="background: linear-gradient(135deg, #2563eb 0%, #8b5cf6 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(37,99,235,0.2);">
          Confirm Subscription
        </a>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.6;">If the button above does not work, copy and paste this link in your web browser:</p>
      <p style="font-size: 12px; font-family: monospace; color: #2563eb; word-break: break-all; background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0;">
        ${verifyLink}
      </p>

      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">
        If you did not sign up for this newsletter, you can safely ignore this email. You will not be subscribed.
      </p>
    </div>
  `;

  if (transporter && smtpUser) {
    try {
      await transporter.sendMail({
        from: `"WebFarm Updates" <noreply@webfarmtech.com>`,
        to: data.email,
        subject: mailSubject,
        html: mailHtml
      });
      return { success: true };
    } catch (err) {
      console.error('❌ Failed to send Double Opt-In verification:', err);
    }
  }

  return { success: true, mocked: true };
}

export async function sendWelcomeNewsletterEmail(data: {
  subscriber_id: string;
  name: string;
  email: string;
}) {
  const smtpUser = process.env.SMTP_USER;
  const transporter = getTransporter();

  const mailSubject = `Welcome to WebFarm Technology community!`;
  const mailHtml = `
    <div style="font-family: sans-serif; color: #1e293b; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
      <h2 style="color: #2563eb; text-align: center; margin-top: 0;">Subscription Confirmed! 🎉</h2>
      <p style="font-size: 15px; line-height: 1.6;">Hello ${data.name},</p>
      <p style="font-size: 15px; line-height: 1.6;">Welcome to the WebFarm Technology community. Your subscription has been verified successfully.</p>
      <p style="font-size: 15px; line-height: 1.6;">You will now receive AI insights, custom software guides, cloud architecture walkthroughs, and updates about our upcoming platforms (like FusionERP and DropTaxi).</p>

      <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 24px 0; font-size: 13px;">
        <span style="font-weight: bold; display: block; margin-bottom: 4px;">Subscriber ID:</span>
        <span style="font-family: monospace; color: #2563eb; font-weight: bold; font-size: 14px;">${data.subscriber_id}</span>
      </div>

      <p style="font-size: 15px; line-height: 1.6;">Thank you for subscribing. Let's explore the future together.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">
        If you wish to unsubscribe, you can do so at any time by clicking the unsubscribe link in our newsletters.
      </p>
    </div>
  `;

  if (transporter && smtpUser) {
    try {
      await transporter.sendMail({
        from: `"WebFarm Updates" <noreply@webfarmtech.com>`,
        to: data.email,
        subject: mailSubject,
        html: mailHtml
      });
      return { success: true };
    } catch (err) {
      console.error('❌ Failed to send welcome newsletter email:', err);
    }
  }

  return { success: true, mocked: true };
}

export async function sendCRMStatusEmail(
  to: string,
  subject: string,
  body: string
) {
  const smtpUser = process.env.SMTP_USER;
  const transporter = getTransporter();

  const mailHtml = `
    <div style="font-family: sans-serif; color: #1e293b; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
      <h2 style="color: #2563eb; margin-top: 0;">WebFarm Tech Updates</h2>
      <p style="font-size: 15px; line-height: 1.6; white-space: pre-line;">${body}</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">
        You are receiving this transactional update regarding your inquiry with WebFarm Technology.
      </p>
    </div>
  `;

  if (transporter && smtpUser) {
    try {
      await transporter.sendMail({
        from: `"WebFarm Projects" <projects@webfarmtech.com>`,
        to,
        subject,
        html: mailHtml
      });
      return { success: true };
    } catch (err) {
      console.error('❌ Failed to send CRM action email:', err);
    }
  }

  return { success: true, mocked: true };
}
