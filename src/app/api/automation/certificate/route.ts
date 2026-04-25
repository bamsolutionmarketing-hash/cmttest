import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import QRCode from 'qrcode';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { token, email, name, score, date } = await req.json();

    if (!token || !email) {
      return NextResponse.json({ error: 'Missing token or email' }, { status: 400 });
    }

    // 1. Generate QR Code
    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify/${token}`;
    const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });

    // 2. Send Email via Resend
    const { data, error } = await resend.emails.send({
      from: 'VFPilot Intelligence <academy@vfpilot.ai>',
      to: [email],
      subject: `🏆 Certificate of Excellence: CMT Simulation Passed`,
      html: `
        <div style="font-family: 'Poppins', sans-serif; background-color: #fafafa; padding: 40px; color: #0f172a;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 40px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
            <div style="background-color: #0f172a; padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 900; font-style: italic;">CERTIFICATE OF EXCELLENCE</h1>
              <p style="color: #64748b; font-size: 10px; font-weight: 700; letter-spacing: 2px; margin-top: 10px;">VFPILOT INTELLIGENCE NETWORK</p>
            </div>
            
            <div style="padding: 40px; text-align: center;">
              <p style="font-size: 10px; font-weight: 900; color: #94a3b8; letter-spacing: 2px; margin-bottom: 10px;">THIS CERTIFIES THAT</p>
              <h2 style="font-size: 32px; font-weight: 900; font-style: italic; color: #0f172a; margin: 0;">${name || 'Thomas V.'}</h2>
              <div style="width: 60px; hieght: 4px; background: #2563eb; margin: 20px auto;"></div>
              
              <p style="font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 30px;">
                Has successfully passed the <strong>CMT Level I Full Simulation</strong> with a verified proficiency score of <strong>${score}%</strong> on ${date}.
              </p>

              <div style="background: #f8fafc; padding: 20px; border-radius: 20px; display: inline-block; margin-bottom: 30px;">
                <img src="${qrCodeDataUrl}" width="120" height="120" style="display: block;" alt="Verification QR Code" />
                <p style="font-size: 8px; font-weight: 900; color: #94a3b8; margin-top: 10px; letter-spacing: 1px;">SCAN TO VERIFY AUTHENTICITY</p>
              </div>

              <div style="border-top: 1px solid #f1f5f9; padding-top: 30px;">
                <a href="${verifyUrl}" style="background: #2563eb; color: white; padding: 16px 32px; border-radius: 16px; text-decoration: none; font-size: 12px; font-weight: 900; font-style: italic; display: inline-block;">
                  VIEW DIGITAL CREDENTIAL
                </a>
              </div>
            </div>

            <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
              <p style="color: #94a3b8; font-size: 8px; font-weight: 700; letter-spacing: 1px; margin: 0;">
                Verification ID: ${token}
              </p>
            </div>
          </div>
          
          <p style="text-align: center; color: #94a3b8; font-size: 10px; margin-top: 20px;">
            VFPilot Academy &copy; 2026. All rights reserved.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (error: any) {
    console.error('Automation error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
