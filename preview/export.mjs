const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function parseScreens(text) {
  const ids = new Set();
  const uuids = new Set();
  return text.split(/\r?\n/).flatMap((row, index) => {
    if (!row.trim()) return [];
    const firstTab = row.indexOf('\t');
    const secondTab = row.indexOf('\t', firstTab + 1);
    const id = Number(row.slice(0, firstTab));
    const identity = row.slice(firstTab + 1, secondTab);
    let [screenUuid, ...title] = identity.trim().split(/\s+/);
    let json = row.slice(secondTab + 1);

    if (uuid.test(identity.trim())) {
      const titleEnd = json.indexOf('\t');
      title = titleEnd < 0 ? [] : [json.slice(0, titleEnd)];
      json = titleEnd < 0 ? '' : json.slice(titleEnd + 1);
      screenUuid = identity.trim();
    }

    const line = index + 1;
    if (firstTab < 0 || secondTab < 0 || !Number.isSafeInteger(id) || id <= 0 || !uuid.test(screenUuid) || !title.join(' ').trim()) {
      throw new Error(`Identidad incompleta en exported_screens.txt:${line}`);
    }
    if (ids.has(id) || uuids.has(screenUuid.toLowerCase())) {
      throw new Error(`Pantalla duplicada en exported_screens.txt:${line}`);
    }
    let pages;
    try {
      pages = JSON.parse(json);
      if (!Array.isArray(pages) || !pages.length || pages.some((page) => !Array.isArray(page?.items))) {
        throw new Error('Se esperaba una lista de páginas con items.');
      }
    } catch (error) {
      throw new Error(`Configuración inválida en exported_screens.txt:${line}: ${error.message}`);
    }
    ids.add(id);
    uuids.add(screenUuid.toLowerCase());
    return [{ id, uuid: screenUuid, title: title.join(' ').trim(), line, pages }];
  });
}

export function walkItems(items) {
  return items.flatMap((item) => Array.isArray(item)
    ? walkItems(item)
    : [item, ...walkItems(item.items || [])]);
}
