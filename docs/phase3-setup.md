# Phase 3 deployment and verification

Base: main at e3bb555c (merged PR #1, original change 9155535). Use a separate Preview project or environment and do not share its inquiry database with Production.

## Configure the inquiry service

1. Create or select a dedicated Supabase Postgres project. Run db/001_inquiries.sql as the database owner. Use separate projects for Preview and Production. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as server-only environment variables. Generate distinct random values (32 bytes or more) for INQUIRY_IP_SALT and INQUIRY_ADMIN_TOKEN.
2. Create a Cloudflare Turnstile widget with the relevant production and preview hostnames. Add NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. If using a Vercel branch alias, add its HTTPS origin to INQUIRY_ALLOWED_ORIGINS and its hostname to the widget. The deployment URL is separately allowed through VERCEL_URL.
3. In Resend, verify a Fanmei sending domain (a dedicated subdomain is suitable). Apply the DNS records shown by Resend only after the domain owner approves. Set RESEND_API_KEY, RESEND_FROM and RESEND_DOMAIN_VERIFIED=true after verification. Production notifications target wt657200@gmail.com. For any Preview mail test set INQUIRY_TEST_RECIPIENT to an approved isolated inbox. The customer's email is only Reply-To. A WhatsApp number stays in the inquiry record.
4. Configure a private scheduler or a staff job to POST /api/admin/retry-notifications periodically with Authorization: Bearer INQUIRY_ADMIN_TOKEN. Each call claims one item. Check review_required records manually before initiating another notification outside the provider's idempotency window. Use GET /api/admin/inquiries?offset=0 (append &format=csv for export) and GET /api/admin/photos?id=<reference>&index=0 with the same header. Never put credentials in URLs. Record retention and account access should be reviewed with the business before enabling intake. Photos use the same transaction as inquiry data. Current intake accepts up to three 900 KB JPEG, PNG or WebP images; oversized files can be discussed with sales, and should only use private storage if large file intake is later enabled.
5. Submit a clearly marked fictional test through the isolated Preview. Confirm its UUID, persistent record, private photo retrieval, duplicate UUID, outbox status, email delivery and failure recovery. Check database and admin requests remain private. Verify Preview environment variables did not propagate into Production.

## Analytics

Set NEXT_PUBLIC_GA_MEASUREMENT_ID only after choosing the production property. The Google tag is loaded only on www.fanmeitextile.com after explicit opt-in. Disable Enhanced Measurement and advertising integrations in the GA4 stream before activation. Explicit events are generate_lead, whatsapp_click, email_click, catalog_download, sample_request, rfq_start, and rfq_error. The lead event represents a newly saved inquiry. WhatsApp and email clicks represent navigation. Inspect DebugView with a test property in a controlled environment before marking generate_lead as a key event. Campaign source and medium are allowlisted and stored only with the inquiry.

## Catalog notes

The authorized July PDF remains byte-for-byte unchanged. P62 (p2), 1001 (p3), 9001 (p4), Y006 (p5), Y007 (p6), 1015 (p7), 2889 (p8), LY2888 (p9), SL2788 (p10), QY2688 (p11), ZX2388 (p12), and 815 (p14) have cropped catalog swatches and HTML construction information. Page 13 visually shows an isolated “S” but does not identify a complete sellable model. Full p13 material remains in the approved PDF. The PDF cover's company wording differs from the website legal name and the owner approved the original download.

P62: p2 lists 340 gsm ±5%, 0.9–1.0 mm, 140–142 cm and fleece. 9001: p4 lists 340 gsm ±5%, 0.8–0.9 mm, 140–142 cm and fleece. 4001 is not specified there. QY2688C is 2.0 mm in p11. 815 is 1.4–1.5 mm per the owner's correction of p14. 288 and 2889 are separate references. 2211, 288 and 4001 require confirmed specifications. The p8 tolerance for 2889A/C is printed as +5% and the meaning should be confirmed. Exact backing, finish, certifications, testing and packing remain order-specific when no confirmed data is supplied.

## Release and rollback

Check the Preview and workflow report before merge. Confirm custom domain binding and which Vercel project actually serves www. Preview responses are marked noindex. The three known production alias hosts redirect to the canonical host when this version runs in a production deployment. Vercel protection may intercept some aliases before application routing. After explicit production authorization, record the serving deployment ID and configuration, deploy, then check DNS, redirects, sitemap, canonical tags, successful intake and isolated notifications. The code rollback is the previous serving Vercel deployment or a reverse PR. Retain the inquiry records when reverting application code. Database schema changes are additive.
