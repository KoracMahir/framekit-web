(async () => {
  const id = new URLSearchParams(location.search).get("id");
  const status = document.querySelector("#setStatus");
  const grid = document.querySelector("#setGrid");
  if (!id) {
    status.textContent = "Missing set id.";
    return;
  }
  try {
    const res = await fetch("/api/mcp/sets/" + encodeURIComponent(id), { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.set) {
      status.textContent = data.error || "This set is not available.";
      return;
    }
    const set = data.set;
    document.querySelector("#setTitle").textContent = set.title || "Store screenshots";
    const projectUrl = set.project_url;
    document.querySelector("#setLead").innerHTML = projectUrl
      ? 'Review finished store PNGs below, or <a href="' +
        projectUrl +
        '">open the full Studio project</a> to edit headlines, themes, and device frames.'
      : "Review the finished images here, then download the files you want to upload.";
    status.textContent = (set.images || []).length + " store images";
    grid.replaceChildren();
    for (const image of set.images || []) {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = image.url;
      img.alt = (image.label || image.platform) + " · " + (image.headline || image.screen);
      const caption = document.createElement("figcaption");
      caption.innerHTML =
        (image.label || image.platform) +
        " · " +
        (image.headline || image.screen) +
        '<br><a download href="' +
        image.url +
        '">Download PNG</a>';
      figure.append(img, caption);
      grid.append(figure);
    }
  } catch {
    status.textContent = "Could not load this set. Sign in and try again.";
  }
})();
