// Star Map diff: given the previous and next Star Map, return the changes as events. Empty when nothing changed.
export function diff(prev, next) {
  const events = [];
  const before = new Map(prev.stars.map((star) => [star.id, star]));
  const after = new Set(next.stars.map((star) => star.id));
  for (const star of next.stars) {
    const old = before.get(star.id);
    if (!old) events.push({ type: 'star-added', star });
    else if (JSON.stringify(old) !== JSON.stringify(star)) events.push({ type: 'star-changed', star });
  }
  for (const star of prev.stars) if (!after.has(star.id)) events.push({ type: 'star-removed', id: star.id });
  const key = (link) => `${link.kind} ${link.from} ${link.to}`;
  const linksBefore = new Set(prev.links.map(key));
  const linksAfter = new Set(next.links.map(key));
  for (const link of next.links) if (!linksBefore.has(key(link))) events.push({ type: 'link-added', link });
  for (const link of prev.links) if (!linksAfter.has(key(link))) events.push({ type: 'link-removed', link });
  return events;
}
