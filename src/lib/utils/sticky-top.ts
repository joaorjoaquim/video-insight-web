/** How much of the top of the window is taken by what sticks there: the header, and the player on a phone. */
export function stickyTop(): number {
  return [...document.querySelectorAll<HTMLElement>("[data-sticks]")]
    .filter((element) => getComputedStyle(element).position === "sticky")
    .reduce((total, element) => total + element.offsetHeight, 0);
}
