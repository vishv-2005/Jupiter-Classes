import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'

const ADMIN_ROUTES = ['/settings', '/teachers']

function matchesRoute(pathname: string, routes: string[]) {
  return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  if (pathname === '/welcome' || pathname === '/.well-known/assetlinks.json') return NextResponse.next()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const isLogin = pathname === '/login'
  const showWelcome = () => NextResponse.rewrite(new URL('/welcome', request.url), {
    headers: { 'Cache-Control': 'private, no-store' },
  })

  if (!url || !key) {
    if (pathname === '/') return showWelcome()
    return new NextResponse('Application authentication is not configured.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }

  let response = NextResponse.next({ request })
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    if (isLogin) return response
    if (pathname === '/') return showWelcome()
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`)
    return NextResponse.redirect(loginUrl)
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.is_active) {
    await supabase.auth.signOut()
    if (isLogin) return response
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('error', 'inactive-account')
    return NextResponse.redirect(loginUrl)
  }

  if (isLogin) {
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = '/'
    homeUrl.search = ''
    return NextResponse.redirect(homeUrl)
  }

  const isAdmin = profile.role === 'admin'
  if (matchesRoute(pathname, ADMIN_ROUTES) && !isAdmin) {
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = '/'
    homeUrl.search = '?error=forbidden'
    return NextResponse.redirect(homeUrl)
  }

  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw.js|register-sw.js|offline.html|manifest.json|icons/|logo.jpg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
