export const dynamic = 'force-dynamic'

export function GET() {
  const packageName = process.env.ANDROID_PACKAGE_NAME?.trim()
  const fingerprints = process.env.ANDROID_APP_CERT_SHA256?.split(',').map((value) => value.trim().toUpperCase()) ?? []

  if (!packageName || !/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(packageName) ||
    !fingerprints.length || !fingerprints.every((value) => /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(value))) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }

  return Response.json([{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: packageName, sha256_cert_fingerprints: fingerprints },
  }], { headers: { 'Cache-Control': 'public, max-age=300' } })
}
