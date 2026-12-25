// Model: holds the Stars and Links of the current Star Map, and the sequence number of the last event applied.
export function createModel(snapshot) {
  return {
    seq: snapshot.seq,
    stars: snapshot.stars.map((star) => ({ ...star })),
    links: snapshot.links.map((link) => ({ ...link })),
  };
}

const sameLink = (a) => (b) => a.from === b.from && a.to === b.to && a.kind === b.kind;

// Applies one Star Map diff event from the server.
export function applyEvent(model, event) {
  model.seq = event.seq;
  if (event.type === 'star-added') model.stars.push({ ...event.star });
  if (event.type === 'star-changed') model.stars = model.stars.map((s) => (s.id === event.star.id ? { ...event.star } : s));
  if (event.type === 'star-removed') {
    model.stars = model.stars.filter((s) => s.id !== event.id);
    model.links = model.links.filter((l) => l.from !== event.id && l.to !== event.id);
  }
  if (event.type === 'link-added' && !model.links.some(sameLink(event.link))) model.links.push({ ...event.link });
  if (event.type === 'link-removed') model.links = model.links.filter((l) => !sameLink(event.link)(l));
}
