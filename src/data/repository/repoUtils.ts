import { extractApiErrorMessage } from '@/data/api/apiClient'

export type RepoResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

export async function runRepoTask<T>(
  task: () => Promise<T>,
  fallbackError: string,
): Promise<RepoResult<T>> {
  try {
    const data = await task()
    return { ok: true, data }
  } catch (error) {
    return {
      ok: false,
      error: extractApiErrorMessage(error, fallbackError),
    }
  }
}
