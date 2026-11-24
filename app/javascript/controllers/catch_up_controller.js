import { Controller } from "@hotwired/stimulus"
import { Turbo } from "@hotwired/turbo-rails"

// Broadcasts sent before the Turbo Stream subscription connects are lost (fast jobs can finish
// first). Once the stream source reports `connected`, refresh the page once to catch up;
// everything after that arrives over the stream.
const caughtUp = new Set() // one catch-up refresh per page, so a long run can't loop

export default class extends Controller {
  static values = { active: Boolean }

  connect() {
    if (!this.activeValue || caughtUp.has(window.location.href)) return
    const source = this.element.querySelector("turbo-cable-stream-source")
    if (!source) return
    if (source.hasAttribute("connected")) return this.refresh()
    this.observer = new MutationObserver(() => {
      if (source.hasAttribute("connected")) this.refresh()
    })
    this.observer.observe(source, { attributes: true, attributeFilter: ["connected"] })
  }

  refresh() {
    this.observer?.disconnect()
    caughtUp.add(window.location.href)
    Turbo.visit(window.location.href, { action: "replace" })
  }

  disconnect() { this.observer?.disconnect() }
}
