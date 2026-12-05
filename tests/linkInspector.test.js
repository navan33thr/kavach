import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectUrl, isPrivateOrReservedIP } from '../server/services/linkInspector.js';

test('isPrivateOrReservedIP blocks loopback, private, link-local, multicast, and IPv4-mapped IPv6 ranges', () => {
  assert.equal(isPrivateOrReservedIP('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIP('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIP('172.16.5.4'), true);
  assert.equal(isPrivateOrReservedIP('192.168.1.1'), true);
  assert.equal(isPrivateOrReservedIP('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIP('::1'), true);
  assert.equal(isPrivateOrReservedIP('[::1]'), true);
  assert.equal(isPrivateOrReservedIP('fe80::1'), true);
  assert.equal(isPrivateOrReservedIP('ff02::1'), true);
  assert.equal(isPrivateOrReservedIP('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIP('::ffff:7f00:1'), true);
  assert.equal(isPrivateOrReservedIP('8.8.8.8'), false);
});

test('SSRF guard blocks localhost, private IPv4, bracketed IPv6, and IPv4-mapped IPv6 URLs', async () => {
  const localRes = await inspectUrl('http://127.0.0.1:8080/admin');
  assert.equal(localRes.domainInfo.ssrfBlocked, true);
  assert.equal(localRes.probeResult.probed, false);

  const localhostRes = await inspectUrl('http://localhost:3000/secret');
  assert.equal(localhostRes.domainInfo.ssrfBlocked, true);

  const metaRes = await inspectUrl('http://169.254.169.254/latest/meta-data');
  assert.equal(metaRes.domainInfo.ssrfBlocked, true);

  const ipv6LoopbackRes = await inspectUrl('http://[::1]:8080/admin');
  assert.equal(ipv6LoopbackRes.domainInfo.ssrfBlocked, true);
  assert.equal(ipv6LoopbackRes.probeResult.probed, false);

  const mappedIpv6Res = await inspectUrl('http://[::ffff:127.0.0.1]/admin');
  assert.equal(mappedIpv6Res.domainInfo.ssrfBlocked, true);
  assert.equal(mappedIpv6Res.probeResult.probed, false);
});

test('rejects dangerous URI schemes and embedded credentials', async () => {
  await assert.rejects(
    () => inspectUrl('javascript:alert(1)'),
    /Unsupported or unsafe URL scheme/i
  );
  await assert.rejects(
    () => inspectUrl('https://sbi@evil.xyz/login'),
    /embedded credentials/i
  );
});

test('detects lookalike brand domain & includes HTTPS disclaimer', async () => {
  const res = await inspectUrl('https://sbi-kyc-update-verify.xyz/pan-otp?token=123');
  assert.ok(res.riskScore >= 70);
  assert.ok(['High Risk', 'Critical'].includes(res.classification));
  assert.ok(res.anomalies.some((a) => a.type.includes('Brand Impersonation')));
  assert.match(res.httpsDisclaimer, /never proves a site is legitimate/i);
});
