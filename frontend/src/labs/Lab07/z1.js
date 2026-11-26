const form = document.querySelector('#calculation')
const select = document.querySelector('#sel_val')
const start = document.querySelector('#start_data')
const results = document.querySelector('#results')
const calculate = document.querySelector('#count_button')
const reset = document.querySelector('#reset')
const labels = { time: 'Время, ч', speed: 'Скорость, км/ч', distance: 'Расстояние, км' }
const output = form.elements.namedItem('result')
output.readOnly = true
reset.type = 'reset'

for (const key of Object.keys(labels)) {
  const input = form.elements.namedItem('val_' + key)
  input.type = 'number'
  input.step = 'any'
  input.min = '0'
  input.required = true
  input.addEventListener('input', () => input.setCustomValidity(''))
}

function update() {
  const selected = select.value
  const chosen = Object.hasOwn(labels, selected)
  start.hidden = calculate.hidden = !chosen
  results.hidden = reset.hidden = true
  for (const key of Object.keys(labels)) {
    const needed = chosen && key !== selected
    document.getElementById(key).hidden = !needed
    const input = form.elements.namedItem('val_' + key)
    input.disabled = !needed
    input.setCustomValidity('')
  }
}

select.addEventListener('change', update)
form.addEventListener('reset', () => setTimeout(update, 0))
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const { value } = select
  if (!Object.hasOwn(labels, value)) return
  const time = form.elements.namedItem('val_time').valueAsNumber
  const speed = form.elements.namedItem('val_speed').valueAsNumber
  const distance = form.elements.namedItem('val_distance').valueAsNumber
  const divisor = { time: 'val_speed', speed: 'val_time' }[value]
  if (divisor && form.elements.namedItem(divisor).valueAsNumber === 0) {
    const input = form.elements.namedItem(divisor)
    input.setCustomValidity('Введите число больше нуля.')
    input.reportValidity()
    return
  }
  const answer = { time: distance / speed, speed: distance / time, distance: time * speed }[value]
  results.querySelector('label').textContent = labels[value]
  output.value = String(answer)
  results.hidden = reset.hidden = false
})
update()
