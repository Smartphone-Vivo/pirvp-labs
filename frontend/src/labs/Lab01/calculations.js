export function calculateBranch(x, b, c) {
  if (x <= 1) {
    return b * x ** 2 - c * x ** 3
  }

  return c * x ** 3 - b * x ** 2
}

export function calculateMath(x, a) {
  switch (a) {
    case 1:
      return Math.abs(x)
    case 2:
      return Math.pow(2, x)
    case 3:
      return Math.cos(x)
  }
}

export function demonstrateArray(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b)
  const values = [...sorted]
  const steps = []

  values.splice(2, 0, 11, 12)
  steps.push(['splice(2, 0, 11, 12)', [...values]])
  values.unshift(11, 12)
  steps.push(['unshift(11, 12)', [...values]])
  values.push(11, 12)
  steps.push(['push(11, 12)', [...values]])
  values.splice(4, 2)
  steps.push(['splice(4, 2)', [...values]])
  values.shift()
  steps.push(['shift()', [...values]])
  values.pop()
  steps.push(['pop()', [...values]])

  return {
    sorted,
    sum: numbers.reduce((sum, value) => sum + value, 0),
    product: numbers.reduce((product, value) => product * value, 1),
    steps,
  }
}
