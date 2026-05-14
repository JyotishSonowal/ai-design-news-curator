# Email Distribution Guide

## Overview
This guide explains how to distribute the AI × Design Weekly newsletter to your IBM team via email.

## Newsletter Files Generated

Each run creates 4 files in the `newsletters/` directory:
- **HTML** - Interactive web version with filters
- **Markdown** - Plain text version
- **JSON** - Structured data
- **PDF** - Professional 2-page newsletter (recommended for email)

## Distribution Options

### Option 1: Email the PDF (Recommended)

The PDF newsletter is designed specifically for email distribution:
- ✅ Professional 2-page layout
- ✅ Dark mode styling (fin.ai theme)
- ✅ Clickable article links
- ✅ Curated top articles only
- ✅ No stats section
- ✅ Works in all email clients

**Steps:**
1. Run the newsletter generator: `npm start`
2. Locate the PDF: `newsletters/ai-design-news-YYYY-MM-DD.pdf`
3. Compose email in IBM Mail (Outlook/Notes)
4. Attach the PDF
5. Add email body (see template below)
6. Send to your team distribution list

### Option 2: Email with HTML Link

If you host the HTML version on an internal server:
1. Upload HTML to IBM internal web server
2. Email the link to your team
3. Recipients can view interactive version with category filters

### Option 3: Embed HTML in Email

Some email clients support embedded HTML:
1. Copy content from the HTML file
2. Paste into email as HTML
3. Note: May not render perfectly in all clients

## Email Template

```
Subject: AI × Design Weekly - [Date]

Hi Team,

Here's this week's curated AI and Design news from across the industry.

This week's highlights:
• Latest AI tools and features
• Design workflow improvements
• Industry news and research
• UX implications of AI

The attached PDF contains clickable links to all articles.

Best regards,
[Your Name]
```

## Automation Options

### Weekly Scheduled Email

You can automate the email distribution:

1. **Using cron + mail command** (macOS/Linux):
```bash
# Add to crontab (crontab -e)
0 9 * * MON cd /path/to/ai-design-news-curator && npm start && mail -s "AI × Design Weekly" -a newsletters/ai-design-news-*.pdf team@ibm.com < email_body.txt
```

2. **Using Node.js email library**:
```bash
npm install nodemailer
```

Create `src/emailSender.js`:
```javascript
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

export async function sendNewsletter(pdfPath, recipients) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.ibm.com', // IBM SMTP server
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: recipients.join(','),
    subject: `AI × Design Weekly - ${new Date().toLocaleDateString()}`,
    text: 'Please find attached this week\'s AI × Design newsletter.',
    html: '<p>Please find attached this week\'s AI × Design newsletter.</p>',
    attachments: [{
      filename: path.basename(pdfPath),
      path: pdfPath
    }]
  };

  await transporter.sendMail(mailOptions);
  console.log('✅ Newsletter sent via email');
}
```

3. **Update .env**:
```
EMAIL_USER=your.email@ibm.com
EMAIL_PASS=your_password
EMAIL_RECIPIENTS=team1@ibm.com,team2@ibm.com
```

## IBM-Specific Considerations

### Email Size Limits
- IBM Mail typically allows 10-25 MB attachments
- PDF newsletters are typically < 1 MB
- No issues expected

### Distribution Lists
- Use IBM distribution lists for team-wide emails
- Request list creation from IT if needed
- Format: `dl-design-team@ibm.com`

### Security
- PDFs are safe to email internally
- All links point to external public sources
- No sensitive IBM data included

### Frequency
- Recommended: Weekly (Monday mornings)
- Can adjust in `config.json` under `schedule`

## Troubleshooting

### Links Not Clickable in PDF
- ✅ Fixed: All article links now use real URLs
- Test by clicking any article title in the PDF

### PDF Too Large
- Current PDFs are ~500 KB (well under limits)
- If needed, reduce articles per category in `generatePDFHTML()`

### Email Blocked
- Check IBM email policies
- Ensure sender is whitelisted
- Use IBM SMTP server for sending

## Next Steps

1. **Test Distribution**
   - Send test email to yourself
   - Verify PDF opens correctly
   - Test clickable links

2. **Set Up Distribution List**
   - Create team distribution list
   - Add all recipients

3. **Schedule Regular Sends**
   - Set up cron job or manual reminder
   - Recommended: Every Monday at 9 AM

4. **Gather Feedback**
   - Ask team for preferences
   - Adjust categories/sources as needed
   - Refine article selection

## Support

For issues or questions:
- Check the main README.md
- Review config.json for customization
- Modify src/newsletterGenerator.js for PDF changes