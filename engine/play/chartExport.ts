import type { ChartData } from './chartValidator'

export function exportChartToJSON(
  chart: ChartData,
  pretty = true,
): string {
  if (!chart || !Array.isArray(chart.notes)) {
    throw new Error('Invalid chart data')
  }

  return JSON.stringify(
    chart,
    null,
    pretty ? 2 : undefined,
  )
}

export function exportChartToObject(
  chart: ChartData,
): ChartData {
  if (!chart || !Array.isArray(chart.notes)) {
    throw new Error('Invalid chart data')
  }

  return JSON.parse(
    JSON.stringify(chart),
  ) as ChartData
}
