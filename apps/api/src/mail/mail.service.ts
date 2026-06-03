import { Injectable } from "@nestjs/common";

interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

@Injectable()
export class MailService {
  async send(options: SendMailOptions): Promise<void> {
    // TODO: Replace with Resend/SES/SendGrid in production
    console.log("\n=== EMAIL ===");
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Body: ${options.text}`);
    console.log("=============\n");
  }

  async sendPasswordReset(email: string, token: string, origin: string): Promise<void> {
    const resetUrl = `${origin}/reset-password?token=${token}`;
    await this.send({
      to: email,
      subject: "Reset your StartupOS password",
      text: `Click the link to reset your password: ${resetUrl}\n\nThis link expires in 1 hour.`,
      html: `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p><p>This link expires in 1 hour.</p>`,
    });
  }

  async sendInvitation(email: string, token: string, origin: string, companyName: string, invitedByName: string): Promise<void> {
    const inviteUrl = `${origin}/accept-invitation?token=${token}`;
    await this.send({
      to: email,
      subject: `You've been invited to join ${companyName} on StartupOS`,
      text: `${invitedByName} has invited you to join ${companyName} on StartupOS.\n\nClick the link to accept: ${inviteUrl}\n\nThis link expires in 7 days.`,
      html: `<p>${invitedByName} has invited you to join <strong>${companyName}</strong> on StartupOS.</p><p>Click <a href="${inviteUrl}">here</a> to accept the invitation.</p><p>This link expires in 7 days.</p>`,
    });
  }
}
