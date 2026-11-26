const header = document.querySelector('#header')
const section = document.querySelector('#razdel2')
const list = document.querySelector('#list')
const results = [
  'После header: ' + header.nextElementSibling.textContent,
  'Пунктов в списке: ' + list.children.length,
  'Перед razdel2: ' + section.previousElementSibling.textContent,
]

for (const result of results) {
  const paragraph = document.createElement('p')
  paragraph.textContent = result
  document.body.append(paragraph)
}

for (const heading of document.querySelectorAll('h2')) {
  heading.innerHTML = '<em>' + heading.innerHTML + '</em>'
}
