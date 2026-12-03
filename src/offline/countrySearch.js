function normalized(text) {
  return String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('en');
}

export function searchCountries(countries, query, limit = 10) {
  const needle = normalized(query).slice(0, 80);
  if (!needle) return [];
  return countries.features.filter((f) => normalized(f.properties?.name).includes(needle))
    .sort((a, b) => {
      const an = normalized(a.properties?.name), bn = normalized(b.properties?.name);
      return Number(!an.startsWith(needle)) - Number(!bn.startsWith(needle)) || an.localeCompare(bn, 'en');
    }).slice(0, Math.max(0, Math.min(20, limit)));
}

export function mountCountrySearch(countries, select) {
  const input = document.getElementById('country-search');
  const results = document.getElementById('country-results');
  const feedback = document.getElementById('country-search-feedback');
  input.addEventListener('input', () => {
    results.replaceChildren();
    const matches = searchCountries(countries, input.value);
    feedback.textContent = input.value.trim() && !matches.length ? 'لا توجد نتائج' : '';
    for (const feature of matches) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = feature.properties.name;
      button.addEventListener('click', () => {
        select(feature);
        results.replaceChildren();
        input.value = '';
        feedback.textContent = '';
        document.getElementById('focus-country').focus();
      });
      row.append(button);
      results.append(row);
    }
  });
}
