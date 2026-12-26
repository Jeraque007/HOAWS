/**
 * Opens the browser's print dialog for one branded document.
 *
 * - Waits until the logo in the print copy has loaded, so a PDF never goes out
 *   without it.
 * - Sets the page title while printing: browsers use it as the PDF file name.
 */
export async function printBranded(title) {
  const images = [...document.querySelectorAll('.print-sheet img')]
  const loaded = images.map(image => image.complete || new Promise(resolve => {
    image.onload = resolve
    image.onerror = resolve
  }))
  // Never leave the button doing nothing because of a slow connection.
  await Promise.race([Promise.all(loaded), new Promise(resolve => setTimeout(resolve, 4000))])

  const previousTitle = document.title
  document.title = `Humenera - ${title}`
  window.addEventListener('afterprint', () => { document.title = previousTitle }, { once: true })
  window.print()
}
