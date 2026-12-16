const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
  'protonmail.com', 'proton.me', 'mail.com', 'yandex.com', 'zoho.com',
  'icloud.com', 'live.com', 'gmx.com',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
  'buff.ly', 'adf.ly', 'shorturl.at', 'rb.gy', 'cutt.ly',
]);

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.click', '.loan', '.work', '.gq', '.tk', '.ml', '.cf'];

/**
 * POST /api/tools/inspect-domain
 * Inspects a recruiter email and/or application URL for phishing & domain red flags.
 */
router.post('/inspect-domain', protect, (req, res) => {
  const { contactEmail = '', applicationUrl = '', companyName = '' } = req.body || {};
  const findings = [];
  let riskScore = 0;

  if (!contactEmail.trim() && !applicationUrl.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least a contact email or an application URL to inspect.',
    });
  }

  let emailDomain = '';
  if (contactEmail.trim()) {
    const lower = contactEmail.trim().toLowerCase();
    if (!lower.includes('@')) {
      riskScore += 25;
      findings.push({ severity: 'HIGH', title: 'Invalid Email Format', detail: 'Missing @ domain separator.' });
    } else {
      emailDomain = lower.split('@').pop();
      if (FREE_EMAIL_DOMAINS.has(emailDomain)) {
        riskScore += 30;
        findings.push({
          severity: 'MEDIUM',
          title: `Free Consumer Webmail (${emailDomain})`,
          detail: 'Official corporate recruiters normally use company-owned domains.',
        });
      } else {
        findings.push({
          severity: 'SAFE',
          title: `Custom Email Domain (${emailDomain})`,
          detail: 'Not on the public free webmail list (note: domain ownership is not externally verified).',
        });
      }
      if (companyName.trim()) {
        const tokens = companyName
          .toLowerCase()
          .replace(/[^a-z\s]/g, ' ')
          .split(/\s+/)
          .filter((t) => t.length >= 3 && !['inc', 'llc', 'ltd', 'corp', 'pvt', 'the'].includes(t));
        if (tokens.length > 0 && !tokens.some((t) => emailDomain.includes(t))) {
          riskScore += 20;
          findings.push({
            severity: 'MEDIUM',
            title: 'Email Domain & Company Name Mismatch',
            detail: `'${emailDomain}' does not appear to match '${companyName.trim()}'.`,
          });
        }
      }
    }
  }

  let urlHost = '';
  if (applicationUrl.trim()) {
    try {
      const raw = applicationUrl.trim();
      const parsed = new URL(raw.includes('://') ? raw : `http://${raw}`);
      urlHost = parsed.hostname.toLowerCase();

      if (parsed.protocol === 'http:') {
        riskScore += 15;
        findings.push({
          severity: 'MEDIUM',
          title: 'Unencrypted HTTP Link',
          detail: 'Application URL does not use HTTPS encryption.',
        });
      } else {
        findings.push({
          severity: 'SAFE',
          title: 'HTTPS Protocol Detected',
          detail: 'Connection to the application portal uses TLS encryption.',
        });
      }

      if (URL_SHORTENERS.has(urlHost)) {
        riskScore += 35;
        findings.push({
          severity: 'HIGH',
          title: `URL Shortener Detected (${urlHost})`,
          detail: 'Shortened links conceal the real destination and are commonly used in phishing.',
        });
      }

      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(urlHost)) {
        riskScore += 40;
        findings.push({
          severity: 'HIGH',
          title: 'Raw IP Address Hostname',
          detail: 'Legitimate career portals use registered domain names, not raw IP addresses.',
        });
      }

      if (SUSPICIOUS_TLDS.some((tld) => urlHost.endsWith(tld))) {
        riskScore += 25;
        findings.push({
          severity: 'MEDIUM',
          title: `High-Risk TLD (${urlHost})`,
          detail: 'Domain uses a top-level domain frequently abused for disposable scam pages.',
        });
      }
    } catch {
      riskScore += 25;
      findings.push({
        severity: 'HIGH',
        title: 'Malformed Application URL',
        detail: 'The URL could not be parsed as a valid web address.',
      });
    }
  }

  const finalScore = Math.min(100, riskScore);
  const verdict = finalScore >= 50 ? 'HIGH RISK' : finalScore >= 25 ? 'MODERATE CAUTION' : 'LOW RISK';

  res.status(200).json({
    success: true,
    inspection: {
      emailDomain: emailDomain || null,
      urlHost: urlHost || null,
      riskScore: finalScore,
      verdict,
      findings,
    },
  });
});

module.exports = router;
