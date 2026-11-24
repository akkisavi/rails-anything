import { Controller } from "@hotwired/stimulus"

// Client-side row filter for the difference viewer: show all cases or failing only.
export default class extends Controller {
  static targets = ["row", "toggle"]

  apply() {
    const failingOnly = this.toggleTarget.checked
    this.rowTargets.forEach((row) => { row.hidden = failingOnly && row.dataset.passed === "true" })
  }
}
