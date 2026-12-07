import type { ChartData } from './chartValidator'
import { validateChart } from './chartValidator'

export interface ChartImportResult {
  success: boolean
  chart: ChartData | null
  error: string | null
}

export function importChartFromJSON(
  json: string,
): ChartImportResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(json)
  } catch {
    return {
      success: false,
      chart: null,
      error: 'Invalid JSON format.',
    }
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    return {
      success: false,
      chart: null,
      error: 'Chart data must be an object.',
    }
  }

  try {
    const chart = parsed as ChartData
    const validation = validateChart(chart)

    if (!validation.valid) {
      return {
        success: false,
        chart: null,
        error: 'Chart validation failed.',
      }
    }

    return {
      success: true,
      chart,
      error: null,
    }
  } catch {
    return {
      success: false,
      chart: null,
      error: 'Unable to validate chart data.',
    }
  }
}
