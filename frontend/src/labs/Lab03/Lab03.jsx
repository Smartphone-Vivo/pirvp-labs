const strings = ['C++', 'JavaScript', 'React', 'Go и C++', 'пример', 'функция', 'c++17', 'HTML', 'PostgreSQL']
const websiteSamples = ['https://example.org', 'заметка', 'http://example.net/page', 'example.com',
  '2026', 'www.example.org', 'текст', 'https://', 'https://example.com:8080', 'https://example.net?q=1']
const snilsSamples = ['000-000-000 00', 'текст', '111-111-111 11', '222-222-22 22', '333-333-33333',
  '444-444-444 44', '555-555-555 555', '666 666 666 66', '777-777-777 77', 'abc-def-ghi jk']

function isWebsite(text) {
  const address = /^https?:\/\//i.test(text) ? text : `https://${text}`
  const url = URL.parse(address)
  return url !== null && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(url.hostname)
}

function StringList({ items }) {
  return (
    <ol>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ol>
  )
}

export default function Lab03() {
  const cPlusCount = strings.filter((text) => text.toLowerCase().includes('c++')).length
  const lengths = strings.flatMap((text, index) => text.length > 5 && text.length < 10 ? [index + 1] : [])
  const websites = websiteSamples.filter(isWebsite)
  const snils = snilsSamples.filter((text) => /^\d{3}-\d{3}-\d{3} \d{2}$/.test(text))

  return (
    <article className="lab">
      <h1>Лабораторная работа №3</h1>
      <p>Вариант 7</p>
      <section>
        <h2>1. Операции со строками</h2>
        <StringList items={strings} />
        <p>Строк с сочетанием C++: {cPlusCount}</p>
        <p>Номера строк длиной от 6 до 9 символов: {lengths.join(', ')}</p>
        <p>Первые четыре символа строки 6: {strings[5].slice(0, 4)}</p>
        <p>Последние три символа строки 5: {strings[4].slice(-3)}</p>
      </section>
      <section>
        <h2>2. Адреса сайтов</h2>
        <StringList items={websiteSamples} />
        <p>Найденные адреса:</p>
        <ul>{websites.map((address) => <li key={address}>{address}</li>)}</ul>
      </section>
      <section>
        <h2>3. Формат СНИЛС</h2>
        <StringList items={snilsSamples} />
        <p>Совпадения по формату: {snils.join(', ')}</p>
      </section>
    </article>
  )
}
