export function buildMailto(email: string, subject: string, body: string): string {
  // mailto line breaks are CRLF (RFC 6068).
  const lines = body.replace(/\r?\n/g, '\r\n');
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
}
