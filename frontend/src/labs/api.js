import { useEffect, useState } from 'react'

export async function request(url, options) {
  let response
  try {
    response = await fetch(url, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Сервер недоступен. Проверьте запуск Docker Compose.')
  }
  if (response.status === 204) return null
  const body = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    throw new Error(body?.error ?? 'Сервер не вернул данные. Проверьте запуск Docker Compose.')
  }
  return body
}

export function useLabData(url) {
  const [result, setResult] = useState({ url: null, data: null, error: '' })
  useEffect(() => {
    const controller = new AbortController()
    request(url, { signal: controller.signal }).then(
      (data) => setResult({ url, data, error: '' }),
      (error) => {
        if (!controller.signal.aborted) setResult({ url, data: null, error: error.message })
      },
    )
    return () => controller.abort()
  }, [url])
  return { data: result.data, error: result.url === url ? result.error : '', loading: result.url !== url }
}
