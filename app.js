require('dotenv').config();

const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors())
app.use(
  '/assets',
  express.static(
    path.join(__dirname, 'assets')
  )
);
app.set('trust proxy', true);

app.get('/', (req, res) => {
  res.send('Node backend is Running!.........');
});

const smtpConfig = {
  host: "mail.infomaniak.com",
  port: 587,
  secure: false, // true for port 465 SSL, false for port 587 STARTTLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
};

const transporter = nodemailer.createTransport(smtpConfig);

// Verify connection configuration on startup
transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP Transporter Connection Error:", error.message);
  } else {
    console.log("SMTP Server is connected and ready to send emails.");
  }
});

function generateAdminTemplate(data, baseUrl) {


  return `
  <div style="
      max-width:700px;
      margin:auto;
      background:#F2EBD9;
      font-family:Arial,sans-serif;
      border-radius:12px;
      overflow:hidden;
      border:1px solid #DDD0B8;
      color:#09162a;
  ">

    <div style="
      background:#09162a;
      padding:30px;
      text-align:center;
    ">
      <img
  src="cid:equuschainlogo"
  alt="EquusChain"
  style="height:70px;"
/>
    </div>

    <div style="padding:30px">

      <h2 style="
        color:#09162a;
        margin-top:0;
      ">
        New Introduction Request
      </h2>

      <table width="100%" cellpadding="10">
        <tr>
          <td><strong>Name</strong></td>
          <td>${data.name}</td>
        </tr>

        <tr style="background:#E8DDCA;">
          <td><strong>Email</strong></td>
          <td>${data.email}</td>
        </tr>

        <tr>
          <td><strong>Organization</strong></td>
          <td>${data.organization || 'N/A'}</td>
        </tr>

        <tr style="background:#E8DDCA;">
          <td><strong>Profile</strong></td>
          <td>${data.profile}</td>
        </tr>

        <tr>
          <td><strong>Primary Interest</strong></td>
          <td>${data.primaryInterest}</td>
        </tr>

        <tr style="background:#E8DDCA;">
          <td><strong>Newsletter</strong></td>
          <td>${data.newsletterOptIn ? 'Yes' : 'No'}</td>
        </tr>

        <tr>
          <td><strong>Submitted At</strong></td>
          <td>${new Date(data.submittedAt).toLocaleString()}</td>
        </tr>

        <tr>
          <td colspan="2">
            <div style="
              margin-top:20px;
              padding:20px;
              background:#FFF;
              border-left:4px solid #8A6A35;
              border-radius:8px;
            ">
              ${data.note || 'No note provided.'}
            </div>
          </td>
        </tr>

      </table>

    </div>

    <div style="
      background:#09162a;
      color:#fff;
      text-align:center;
      padding:20px;
      font-size:12px;
    ">
      EquusChain • Automated Notification
    </div>

  </div>
  `;
}

function generateClientTemplate(data) {


  return `
  <div style="
      max-width:700px;
      margin:auto;
      background:#F2EBD9;
      font-family:Arial,sans-serif;
      border-radius:12px;
      overflow:hidden;
      border:1px solid #DDD0B8;
      color:#09162a;
  ">

    <div style="
      background:#09162a;
      text-align:center;
      padding:35px;
    ">
     <img
  src="cid:equuschainlogo"
  alt="EquusChain"
  style="height:70px;"
/>
    </div>

    <div style="padding:35px">

      <h2 style="
        color:#09162a;
        margin-top:0;
      ">
        Thank You, ${data.name}
      </h2>

      <p>
        We have successfully received your introduction request.
      </p>

      <div style="
        background:#FFF;
        border-left:4px solid #8A6A35;
        padding:20px;
        margin:25px 0;
        border-radius:8px;
      ">
        <strong>Profile:</strong> ${data.profile}<br><br>
        <strong>Interest:</strong> ${data.primaryInterest}
      </div>

      <p>
        Our team will review your submission and contact you if further information is required.
      </p>

      <p>
  For compliance-related enquiries, please contact
  <a
    href="mailto:compliance@equuschain.io"
    style="color:#8A6A35;text-decoration:none;"
  >
    compliance@equuschain.io
  </a>
</p>

      <p>
        Regards,<br>
        <strong>EquusChain Team</strong>
      </p>

    </div>

    <div style="
      background:#09162a;
      color:white;
      text-align:center;
      padding:20px;
      font-size:12px;
    ">
      © 2026 EquusChain. All rights reserved.
    </div>

  </div>
  `;
}

app.post('/api/enquiry', async (req, res) => {
  const {
    name,
    email,
    organization,
    profile,
    primaryInterest,
    note,
    newsletterOptIn,
    submittedAt
  } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: 'Name and email are required.'
    });
  }

  const adminEmail = process.env.SMTP_USER;
  const adminMailOptions = {
    from: `"EquusChain Website" <${adminEmail}>`,
    to: adminEmail,
    subject: `New Introduction Request - ${name}`,
    html: generateAdminTemplate({
      name,
      email,
      organization,
      profile,
      primaryInterest,
      note,
      newsletterOptIn,
      submittedAt
    }),
    attachments: [
      {
        filename: 'equuschain-logo.png',
        path: path.join(__dirname, 'assets/logo.png'),
        cid: 'equuschainlogo'
      }
    ]
  };

  const clientMailOptions = {
    from: `"EquusChain" <${adminEmail}>`,
    to: email,
    subject: 'Thank You for Your Introduction Request',
    html: generateClientTemplate({
      name,
      profile,
      primaryInterest
    }),
    attachments: [
      {
        filename: 'equuschain-logo.png',
        path: path.join(__dirname, 'assets/logo.png'),
        cid: 'equuschainlogo'
      }
    ]
  };

  try {
    await Promise.all([
      transporter.sendMail(adminMailOptions),
      transporter.sendMail(clientMailOptions)
    ]);

    res.json({
      success: true,
      message: 'Request received successfully and is under review.'
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
