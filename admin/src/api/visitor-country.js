const ALLOWED_ORIGIN = 'https://shaadh07.github.io'

export function GET(request) {
  const origin = request.headers.get('origin')

  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  }

  if (origin && origin !== ALLOWED_ORIGIN) {
    return new Response(
      JSON.stringify({ error: 'Origin not allowed' }),
      {
        status: 403,
        headers,
      }
    )
  }

  const country = request.headers.get(
    'x-vercel-ip-country'
  )

  const validCountry =
    country &&
    /^[A-Z]{2}$/.test(country) &&
    country !== 'XX'

  return new Response(
    JSON.stringify({
      country: validCountry ? country : null,
    }),
    {
      status: 200,
      headers,
    }
  )
}