import { lazyWithRetry } from '../utils/lazyWithRetry'

const loadHomePage = () => import('./HomePage')

export let HomePage = lazyWithRetry(loadHomePage)

// Swap in the resolved page before first render so the homepage never flashes a loading spinner
export async function preloadHomePage() {
  HomePage = (await loadHomePage()).default
}
