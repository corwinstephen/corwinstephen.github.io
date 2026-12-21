(() => {
  if (!window.ResizeObserver) return;
  const nav = document.querySelector(".dates");
  const posts = [...nav.querySelectorAll("a")].reverse().map((link, id) => ({
    link, id, topics: link.dataset.topics.split(",")
  }));

  function svg(tag, attributes = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    return el;
  }

  const tree = svg("svg");
  const guides = svg("defs");
  tree.append(guides);
  for (const { link, id } of posts.slice().reverse()) {
    const anchor = svg("a", { "aria-label": link.getAttribute("aria-label") || link.title });
    if (link.href) anchor.setAttribute("href", link.href);
    const title = svg("title");
    title.textContent = link.title;
    const text = svg("text", { "dominant-baseline": "central" });
    const date = svg("textPath", { href: "#date-" + id, startOffset: "50%", "text-anchor": "middle" });
    date.textContent = link.textContent;
    text.append(date);
    anchor.append(title, text);
    tree.append(anchor);
  }

  // The first two city posts are the shared base. Related topics fork again
  // into gardening / water and technology / creative work.
  const nature = [], making = [];
  for (const post of posts.slice(2)) {
    const has = (...names) => names.some(name => post.topics.includes(name));
    if (has("water", "cities", "climate", "urbanism")) nature.push({ ...post, inner: true });
    else if (has("ecology", "landscapes", "gardening")) nature.push(post);
    else if (has("creativity", "art", "writing")) making.push({ ...post, inner: true });
    else if (has("technology", "design")) making.push(post);
    else (nature.length <= making.length ? nature : making).push(post);
  }

  // Coordinates are relative to the root at bottom center. The cubic guides
  // live in defs, so no strokes or connecting lines are rendered.
  const curves = [
    [25, 28, 61, -27], [22, -5, 70, -6], [47, 5, 51, -36],
    [23, 1, 61, 3], [24, -34, 58, 27], [35, 30, 62, 24],
    [15, 12, 66, -26], [52, -3, 49, 30], [35, -24, 76, -11]
  ];

  function grow(post, x, y, dx) {
    const dy = -Math.sqrt(100 ** 2 - dx ** 2);
    const point = (along, across) => [
      x + (dx * along - dy * across) / 100,
      y + (dy * along + dx * across) / 100
    ];
    const [a, b, c, d] = curves[post.id % curves.length];
    const points = [point(0, 0), point(a, b), point(c, d), point(100, 0)];
    if (dx < 0) points.reverse();
    const [start, first, second, end] = points;
    guides.append(svg("path", { id: "date-" + post.id, d: `M${start} C${first} ${second} ${end}` }));
    return point(100, 0);
  }

  // Each fork gets its own inset from the viewport. Round the corners,
  // then cut the route into date-length pieces, including through turns.
  function wrap(rest, [x, y], side, inner, width, height) {
    if (!rest.length) return true;
    if (rest.length === 1) {
      grow(rest[0], x, y, inner ? side * 18 : -side * 16);
      return true;
    }
    if (width < 490 || height < 540) return false;
    const inset = inner ? 22 : 70;
    const edge = side * (width / 2 - inset);
    const top = inset - height;
    const bottom = -inset;
    const radius = Math.min(78, Math.abs(edge - x) / 2, y - top - 5);
    const r = side * radius;
    const route = svg("path", { d: `M${x} ${y} V${top + radius}
      Q${x} ${top} ${x + r} ${top} H${edge - r}
      Q${edge} ${top} ${edge} ${top + radius} V${bottom - radius}
      Q${edge} ${bottom} ${edge - r} ${bottom} H${side * (inset + 38)}` });
    if (route.getTotalLength() < rest.length * 108) return false;
    rest.forEach(({ id }, i) => {
      const points = [];
      for (let j = 0; j <= 108; j += 3) {
        const { x, y } = route.getPointAtLength(i * 108 + j);
        // Keep long runs along the edge from becoming perfectly straight.
        const distance = i * 108 + j;
        const wave = 7 * Math.sin(distance / 39) * Math.sin(distance / 93);
        points.push([x + wave, y + 6 * Math.sin(distance / 27)]);
      }
      const dx = points.at(-1)[0] - points[0][0];
      if (Math.abs(dx) < 15 ? side < 0 : dx < 0) points.reverse();
      guides.append(svg("path", { id: "date-" + id, d: "M" + points.join(" L") }));
    });
    return true;
  }

  function layout(width, height) {
    guides.replaceChildren();
    let fork = [0, -17];
    posts.slice(0, 2).forEach((post, i) => {
      fork = grow(post, ...fork, i ? 28 : -22);
    });
    for (const [side, group] of [[-1, nature], [1, making]]) {
      if (!group.length) continue;
      const [x, y] = grow(group[0], fork[0] + side * 8, fork[1] - 6, side * 66);
      for (const inner of [false, true]) {
        const [first, ...rest] = group.slice(1).filter(post => !!post.inner === inner);
        if (!first) continue;
        const direction = inner ? -side : side;
        const tip = grow(first, x + direction * 9, y - 7, direction * (inner ? 32 : 43));
        if (!wrap(rest, tip, side, inner, width, height)) return false;
      }
    }
    return true;
  }

  nav.replaceChildren(tree);
  new ResizeObserver(() => {
    // Expand the drawing area only when a branch has used its entire route.
    const { clientWidth: width, clientHeight: height } = nav;
    if (!width || !height) return;
    let scale = Math.min(1.12, width / 310, height / 525);
    while (!layout(width / scale, height / scale)) scale *= 0.92;
    const w = width / scale, h = height / scale;
    const bounds = tree.getBBox();
    const center = bounds.y + bounds.height / 2;
    tree.setAttribute("viewBox", `${-w / 2} ${center - h / 2} ${w} ${h}`);
  }).observe(nav);
})();
