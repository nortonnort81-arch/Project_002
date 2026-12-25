// Model: holds the Stars and Links of the current Star Map.
export function createModel(snapshot) {
  return {
    stars: snapshot.stars.map((star) => ({ ...star })),
    links: snapshot.links.map((link) => ({ ...link })),
  };
}
