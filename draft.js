// حفظ الكلام وانت بتكتب، وحفظ الصور لحد ما الطلب يتسجل
window.ttPhotos = (() => {
  const open = () => new Promise((ok, no) => { const r = indexedDB.open("toon", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction("p", mode), q = f(t.objectStore("p")); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
  // تصغير الصورة علشان تبقى أقل من 2 ميجا
  const shrink = async file => { try { const im = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, "image/jpeg", .85)); } catch (e) { return file; } };
  return {
    save: async files => { const list = []; for (const f of [...files].slice(0, 10)) list.push(await shrink(f)); await run("readwrite", s => s.put(list, "order")); },
    get: async () => { try { return (await run("readonly", s => s.get("order"))) || []; } catch (e) { return []; } },
    clear: async () => { try { await run("readwrite", s => s.delete("order")); } catch (e) {} }
  };
})();
window.ttKeep = (form, key) => {
  const fields = () => [...form.querySelectorAll("input:not([type=file]):not([type=password]),select,textarea")];
  const id = (f, i) => f.name || f.dataset.k || "f" + i;
  try { const v = JSON.parse(localStorage.getItem(key)) || {}; fields().forEach((f, i) => { const x = v[id(f, i)]; if (x) f.value = x; }); } catch (e) {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields().map((f, i) => [id(f, i), f.value])))); } catch (e) {} };
  form.addEventListener("input", save); form.addEventListener("change", save);
};
