export const API_URL = import.meta.env.API_URL ?? import.meta.env.VITE_API_URL ?? ''

export const apiPath = (path: string) => {
  if (!API_URL) {
    return path
  }

  return `${API_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}
