import { useContext } from 'react'
import DemoDataContext from './demo-data-context.js'

export function useDemoData() {
  const context = useContext(DemoDataContext)

  if (!context) {
    throw new Error('useDemoData must be used within a DemoDataProvider.')
  }

  return context
}
