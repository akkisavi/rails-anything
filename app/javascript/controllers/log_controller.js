import { Controller } from "@hotwired/stimulus"

// Keeps a streaming log scrolled to the bottom unless the reader scrolled up.
export default class extends Controller {
  connect() {
    this.stick = true
    this.element.scrollTop = this.element.scrollHeight
    this.element.addEventListener("scroll", () => {
      const el = this.element
      this.stick = el.scrollHeight - el.scrollTop - el.clientHeight < 24
    })
    this.observer = new MutationObserver(() => { if (this.stick) this.element.scrollTop = this.element.scrollHeight })
    this.observer.observe(this.element, { childList: true, subtree: true, characterData: true })
  }

  disconnect() { this.observer?.disconnect() }
}
