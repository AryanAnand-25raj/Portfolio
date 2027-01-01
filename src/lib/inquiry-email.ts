import { escapeHtml } from './sanitize';
import { formatInquiry, type Inquiry } from './inquiries';

// Inline the base palette for mail readers that discard embedded styles.
export function inquiryEmail(entry: Inquiry) {
  const formatted = formatInquiry(entry);
  formatted.subject = `Portfolio inquiry | ${entry.email} | ${entry.inquiry} | ${formatted.reference}`;
  const name = escapeHtml(entry.name);
  const email = escapeHtml(entry.email);
  const reply = 'mailto:' + encodeURIComponent(entry.email).replace('%40', '@');
  const message = escapeHtml(entry.message).replace(/\r\n?|\n/g, '<br>');
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<style>
@media (prefers-color-scheme: dark) {
  .sheet {background:#141513!important;color:#f0efea!important}
  .paper {background:#272a25!important;color:#f0efea!important;border-color:#424940!important}
  .muted {color:#b9beb4!important}
  .link {color:#addebe!important}
}
</style></head>
<body class="sheet" style="margin:0;background:#edeee2;color:#1a211e;font:16px/1.55 Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${name} · ${escapeHtml(entry.inquiry)} · ${formatted.reference}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;text-align:left">
<tr><td style="background:#1c4139;background-image:linear-gradient(120deg,#153b34,#315d50);color:#ffffeb;border-radius:22px 22px 0 0;padding:28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="font:12px monospace;letter-spacing:2px;color:#cbe6d4">ARYAN ANAND &nbsp; / &nbsp; INBOX</td>
<td align="right"><span style="border-radius:30px;background:#ffb08b;padding:10px 14px;color:#182f27;font:bold 13px Georgia,serif">AA</span></td>
</tr></table>
<h1 style="margin:32px 0 14px;font:normal 38px/1.08 Georgia,serif">A note from<br><em style="color:#e0d2ff">${name}</em></h1>
<div style="font-size:15px;color:#ffffeb">${escapeHtml(entry.inquiry)}</div>
</td></tr>
<tr><td class="paper" style="padding:28px;border:1px solid #d9dece;border-radius:0 0 22px 22px;background:#ffffeb;color:#1a211e;word-break:break-word">
<div style="font:12px monospace;letter-spacing:1px;margin-bottom:6px">REPLY ADDRESS</div>
<a class="link" href="${reply}" style="color:#28584a">${email}</a>
<div style="border-top:1px solid #959d924d;margin:22px 0;padding-top:22px;line-height:1.65;overflow-wrap:anywhere">${message}</div>
<a href="${reply}?subject=${encodeURIComponent('Re: '+formatted.subject)}" style="display:inline-block;text-decoration:none;background:#ead7fd;color:#171719;padding:12px 22px;border-radius:30px;font-weight:bold">Reply to ${name} ↗</a>
</td></tr>
<tr><td class="muted" style="padding:18px;color:#596458;text-align:center;font:12px monospace">PORTFOLIO &nbsp; &bull; &nbsp; INQUIRY &nbsp; / &nbsp; ${escapeHtml(formatted.reference)}</td></tr>
</table></td></tr></table></body></html>`;
  return { ...formatted, html };
}
