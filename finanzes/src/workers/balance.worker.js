import { computeFinanceTask } from '../helpers/workerTasks.js'

self.onmessage = ({ data } = {}) => {
  const { id, type, payload } = data || {}
  try {
    self.postMessage({ id, result: computeFinanceTask(type, payload) })
  } catch (error) {
    self.postMessage({ id, error: error?.message || 'Worker error' })
  }
}
