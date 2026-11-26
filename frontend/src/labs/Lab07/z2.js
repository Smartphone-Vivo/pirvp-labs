const form = document.querySelector('#personal_data')
const radios = [...form.querySelectorAll('input[type=radio]')]
const partner = document.querySelector('#partner_data')
const warning = document.querySelector('#warning')
const married = document.querySelector('#married')
const cancel = form.querySelector('button[value=reset]')
const message = document.createElement('p')
message.setAttribute('role', 'status')
form.append(message)
cancel.type = 'reset'

function updatePartner() {
  partner.hidden = !married.checked
  partner.querySelector('input').disabled = !married.checked
}

function clearFeedback() {
  warning.hidden = true
  message.textContent = ''
  form.querySelectorAll('[aria-invalid]').forEach((field) => {
    field.removeAttribute('aria-invalid')
    field.style.backgroundColor = ''
  })
}

for (const radio of radios) {
  radio.checked = false
  radio.addEventListener('change', updatePartner)
}
updatePartner()
clearFeedback()
form.elements.namedItem('fio').focus()
form.addEventListener('reset', () => setTimeout(() => {
  clearFeedback()
  updatePartner()
  form.elements.namedItem('fio').focus()
}, 0))
form.addEventListener('submit', (event) => {
  event.preventDefault()
  clearFeedback()
  const missing = [...form.querySelectorAll('input[type=text]:enabled')].filter((input) => !input.value.trim())
  if (!radios.some((radio) => radio.checked)) missing.push(radios[0].parentElement)
  for (const field of missing) {
    field.setAttribute('aria-invalid', 'true')
    field.style.backgroundColor = '#ffe0e0'
  }
  warning.hidden = missing.length === 0
  if (warning.hidden) message.textContent = 'Данные приняты!'
})
