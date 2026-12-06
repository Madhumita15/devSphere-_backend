const transporter = require("../config/mail.config");
const generateOTP = require("./generateOtp");

class SendEmail {
 static async verifyMail(user) {
    const otp = await generateOTP({ userId: user._id });
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: user.email,
        subject: "otp- verify your account",
        html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Verify Your Email</title>
        </head>

        <body style="
          margin: 0;
          padding: 0;
          background-color: #f4f6f8;
          font-family: Arial, Helvetica, sans-serif;
          color: #333333;
        ">

          <div style="
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          ">

            <!-- Header -->
            <div style="
              background-color: #4f46e5;
              padding: 25px;
              text-align: center;
            ">
              <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 24px;
              ">
                Verify Your Email
              </h1>
            </div>

            <!-- Content -->
            <div style="padding: 35px;">

              <h2 style="
                margin-top: 0;
                color: #222222;
              ">
                Hello ${user.name},
              </h2>

              <p style="
                font-size: 16px;
                line-height: 1.6;
              ">
                Thank you for creating an account with us.
                Please use the verification code below to verify your email address.
              </p>

              <!-- OTP -->
              <div style="
                margin: 30px 0;
                text-align: center;
              ">

                <p style="
                  margin-bottom: 10px;
                  color: #555555;
                  font-size: 15px;
                ">
                  Your Verification Code
                </p>

                <div style="
                  display: inline-block;
                  padding: 15px 30px;
                  background-color: #f3f4f6;
                  border: 1px solid #e5e7eb;
                  border-radius: 8px;
                  font-size: 30px;
                  font-weight: bold;
                  letter-spacing: 8px;
                  color: #4f46e5;
                ">
                  ${otp}
                </div>

              </div>

              <p style="
                font-size: 15px;
                line-height: 1.6;
                color: #555555;
              ">
                This OTP is required to verify your account.
                Please do not share this code with anyone.
              </p>

              <p style="
                font-size: 15px;
                line-height: 1.6;
                color: #555555;
              ">
                If you did not create this account, you can safely ignore this email.
              </p>

              <p style="
                margin-top: 30px;
                font-size: 15px;
              ">
                Thank you,<br />
                <strong>Admin Team</strong>
              </p>

            </div>

            <!-- Footer -->
            <div style="
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #888888;
              font-size: 12px;
            ">
              <p style="margin: 0;">
                This is an automated email. Please do not reply.
              </p>
            </div>

          </div>

        </body>
        </html>
      `,
      });
      console.log("final");
      return otp;
    } catch (error) {
      throw error;
    }
  }

  static async sendOrganizationInvitation({
  email,
  name,
  organizationName,
  role,
  inviterName,
  invitationUrl
}) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `You're invited to join ${organizationName} on DevSphere!`,

      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Organization Invitation</title>
        </head>

        <body style="
          margin: 0;
          padding: 0;
          background-color: #f4f6f8;
          font-family: Arial, Helvetica, sans-serif;
          color: #333333;
        ">

          <div style="
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          ">

            <!-- Header -->
            <div style="
              background-color: #25121f;
              padding: 30px;
              text-align: center;
            ">
              <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 27px;
              ">
                DevSphere
              </h1>

              <p style="
                margin: 10px 0 0;
                color: #e85acb;
                font-size: 14px;
              ">
                Project Management & Team Collaboration
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 35px;">

              <h2 style="color: #25121f;">
                Hello ${name || "there"},
              </h2>

              <p style="
                font-size: 16px;
                line-height: 1.7;
              ">
                You have been invited to join
                <strong>${organizationName}</strong>
                on DevSphere.
              </p>

              <div style="
                margin: 25px 0;
                padding: 20px;
                background-color: #faf5f9;
                border: 1px solid #eadce7;
                border-radius: 8px;
              ">

                <h3 style="
                  margin-top: 0;
                  color: #25121f;
                ">
                  Invitation Details
                </h3>

                <p><strong>Organization:</strong> ${organizationName}</p>

                <p><strong>Role:</strong> ${role.replace(/_/g, " ")}</p>

                <p><strong>Invited By:</strong> ${inviterName}</p>

              </div>

              <p style="
                font-size: 15px;
                line-height: 1.7;
                color: #555555;
              ">
                Join your team to collaborate on projects,
                manage tasks, track progress, and work together
                efficiently.
              </p>

              <!-- Invitation Button -->
              <div style="
                margin: 35px 0;
                text-align: center;
              ">

                <a
                  href="${invitationUrl}"
                  style="
                    display: inline-block;
                    padding: 15px 35px;
                    background-color: #b51898;
                    color: #ffffff;
                    text-decoration: none;
                    border-radius: 7px;
                    font-size: 16px;
                    font-weight: bold;
                  "
                >
                  Review Invitation
                </a>

              </div>

              <p style="
                font-size: 14px;
                line-height: 1.6;
                color: #666666;
              ">
                This invitation will expire in 7 days.
                If you were not expecting this invitation,
                you can safely ignore this email.
              </p>

              <p style="
                font-size: 14px;
                line-height: 1.6;
                color: #666666;
              ">
                If the button doesn't work, copy and paste
                the following link into your browser:
              </p>

              <p style="
                font-size: 13px;
                word-break: break-all;
                color: #b51898;
              ">
                ${invitationUrl}
              </p>

              <p style="margin-top: 30px;">
                Best Regards,<br />
                <strong>DevSphere Team</strong>
              </p>

            </div>

            <!-- Footer -->
            <div style="
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #888888;
              font-size: 12px;
            ">
              <p>© ${new Date().getFullYear()} DevSphere. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>

          </div>

        </body>
        </html>
      `
    });

    return true;

  } catch (error) {
    throw error;
  }
}


}

module.exports = SendEmail;
