import { computeFinanceTask } from '../helpers/workerTasks.js'

let worker = null
let workerFailed = false
let sequence = 0
const pending = new Map()

function getWorker() {
  if (worker || workerFailed) return worker
  // happy-dom/tests and browsers without module workers use the fallback.
  if (typeof Worker === 'undefined' || import.meta.env?.MODE === 'test') {
    workerFailed = true
    return null
  }

  try {
    worker = new Worker(new URL('./balance.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      const entry = pending.get(data?.id)
      if (!entry) return
      pending.delete(data.id)
      if (data.error) entry.reject(new Error(data.error))
      else entry.resolve(data.result)
    }
    worker.onerror = () => {
      workerFailed = true
      for (const entry of pending.values()) entry.reject(new Error('worker-error'))
      pending.clear()
      worker?.terminate?.()
      worker = null
    }
  } catch {
    workerFailed = true
    worker = null
  }

  return worker
}

/**
 * Runs a calculation off the main thread when possible. Any worker failure
 * falls back to the same pure implementation instead of breaking the UI.
 */
export async function runBalanceTask(type, payload = {}) {
  const instance = getWorker()
  if (!instance) return computeFinanceTask(type, payload)

  try {
    return await new Promise((resolve, reject) => {
      const id = ++sequence
      pending.set(id, { resolve, reject })
      instance.postMessage({ id, type, payload })
    })
  } catch {
    return computeFinanceTask(type, payload)
  }
}
