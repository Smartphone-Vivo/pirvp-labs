const countries = document.querySelector('#countryList')
const population = document.querySelector('#population')
const pairs = Array.from(countries.children, (country, index) => ({
  country: country.textContent,
  population: parseFloat(population.children[index].textContent),
})).sort((a, b) => b.population - a.population)

function item(text) {
  const li = document.createElement('li')
  li.textContent = text
  return li
}

countries.replaceChildren(...pairs.map((pair) => item(pair.country)))
population.replaceChildren(...pairs.map((pair) => item(pair.population + ' млн. чел.')))
const summary = document.createElement('p')
const total = pairs.reduce((sum, pair) => sum + pair.population, 0)
summary.textContent = 'Стран: ' + pairs.length + '. Суммарное население: ' + total.toFixed(1) + ' млн. чел.'
const results = document.createElement('ol')
results.replaceChildren(...pairs.map((pair) => item(pair.country + ' — ' + pair.population + ' млн. чел.')))
document.body.append(summary, results)
