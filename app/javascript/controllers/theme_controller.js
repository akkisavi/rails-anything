import { Controller } from "@hotwired/stimulus"

// Toggles dark mode and remembers the choice per browser.
export default class extends Controller {
  toggle() {
    const dark = document.documentElement.classList.toggle("dark")
    try { localStorage.setItem("pp-theme", dark ? "dark" : "light") } catch (_) {}
  }
}
