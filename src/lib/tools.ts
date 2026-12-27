export const FEE_PRESETS = [
  { id: 'pix', label: 'Pix', rate: 0 },
  { id: 'debito', label: 'Débito', rate: 0.015 },
  { id: 'credito', label: 'Crédito à vista', rate: 0.035 },
  { id: 'parcelado', label: 'Parcelado', rate: 0.08 },
  { id: 'custom', label: 'Personalizada', rate: null },
] as const

export type PriceInput = {
  cost: number
  extra: number
  feeRate: number
  marginRate: number
}

export type PriceResult = {
  suggestedPrice: number
  feeAmount: number
  netProfit: number
  valid: boolean
  message: string
}

export function suggestPrice(input: PriceInput): PriceResult {
  const base = input.cost + input.extra
  const denom = 1 - input.feeRate - input.marginRate
  if (base < 0 || input.feeRate < 0 || input.marginRate < 0) {
    return emptyPrice('Informe valores positivos.')
  }
  if (denom <= 0) {
    return emptyPrice('A taxa e a margem juntas precisam ficar abaixo de 100%.')
  }
  const suggestedPrice = roundMoney(base / denom)
  const feeAmount = roundMoney(suggestedPrice * input.feeRate)
  const netProfit = roundMoney(suggestedPrice - feeAmount - base)
  return {
    suggestedPrice,
    feeAmount,
    netProfit,
    valid: true,
    message: '',
  }
}

export type EmployeeSimInput = {
  employees: 1 | 2
  salary: number
}

export type EmployeeSimResult = {
  employees: 1 | 2
  salary: number
  inssPatronal: number
  fgts: number
  feriasProvision: number
  decimoProvision: number
  monthlyCash: number
  monthlyWithReserve: number
  annualReserve: number
}

export function simulateEmployees(input: EmployeeSimInput): EmployeeSimResult {
  const salary = Math.max(0, input.salary)
  const inssPatronal = roundMoney(salary * 0.03)
  const fgts = roundMoney(salary * 0.08)
  const feriasProvision = roundMoney((salary / 12) * (4 / 3))
  const decimoProvision = roundMoney(salary / 12)
  const monthlyCash = roundMoney(salary + inssPatronal + fgts)
  const monthlyWithReserve = roundMoney(monthlyCash + feriasProvision + decimoProvision)
  return {
    employees: input.employees,
    salary,
    inssPatronal: roundMoney(inssPatronal * input.employees),
    fgts: roundMoney(fgts * input.employees),
    feriasProvision: roundMoney(feriasProvision * input.employees),
    decimoProvision: roundMoney(decimoProvision * input.employees),
    monthlyCash: roundMoney(monthlyCash * input.employees),
    monthlyWithReserve: roundMoney(monthlyWithReserve * input.employees),
    annualReserve: roundMoney(roundMoney(monthlyWithReserve * input.employees) * 12),
  }
}

function emptyPrice(message: string): PriceResult {
  return { suggestedPrice: 0, feeAmount: 0, netProfit: 0, valid: false, message }
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}
