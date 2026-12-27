// blocco tasto destro e scorciatoie per vedere il codice (è solo un deterrente)
document.addEventListener("contextmenu", (e) => e.preventDefault());

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  const viewSource = e.ctrlKey && (key === "u" || key === "s");
  const devTools = key === "f12" || (e.ctrlKey && e.shiftKey && (key === "i" || key === "j"));
  if (viewSource || devTools) e.preventDefault();
});
