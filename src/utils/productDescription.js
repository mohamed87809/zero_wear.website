const leakedAdminFormMarkers = [
  'Sizes (comma-separated)',
  'Colors (comma-separated)',
  'Product Images',
  'Show Stock Information on Product Page',
  `When disabled, no stock or "low stock" message will be shown to customers on this product's page.`,
];

export function normalizeProductDescription(value) {
  if (typeof value !== 'string') return '';

  const description = value.trim();
  const searchable = description.replace(/\s+/g, ' ');
  let markerSearchFrom = 0;

  for (const marker of leakedAdminFormMarkers) {
    const markerIndex = searchable.indexOf(marker, markerSearchFrom);
    if (markerIndex === -1) return description;
    markerSearchFrom = markerIndex + marker.length;
  }

  const actionIndex = ['Add Product', 'Save Changes']
    .map((label) => searchable.indexOf(label, markerSearchFrom))
    .filter((index) => index !== -1)
    .sort((left, right) => left - right)[0];

  if (actionIndex === undefined) return description;

  const cancelIndex = searchable.indexOf('Cancel', actionIndex + 1);
  if (cancelIndex === -1) return description;

  return searchable.slice(cancelIndex + 'Cancel'.length).trim();
}
