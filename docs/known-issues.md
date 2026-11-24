# Known issues and limitations

- **Weak Ruby isolation on Windows.** Migrated Ruby runs as a local child process. It has a cleared env and a timeout, but no filesystem, network or memory isolation. Install Ruby in the WSL distro to get bwrap. See decisions.md.
- **Platform differences show up as real diffs.** The original runs on Linux (bwrap) and the weak Ruby runner on Windows, so OS-dependent behaviour (errno codes, path rules) can differ. The default exception map has `OSError → Errno::*` for this. Other cases need a unit-level rule.
- **CPython `sum()` semantics.** Python 3.12+ uses compensated float summation, which Ruby's `Array#sum` doesn't reproduce bit for bit. Fuzzing found this in the `mean` port. See `samples/ports/textkit.rb#python_sum`.
- **Fast jobs vs. Turbo Stream subscription.** A job can finish before the browser subscribes, and those broadcasts are lost. `catch_up_controller.js` refreshes the execution page once when the stream connects. In development the cable subscription can take several seconds to confirm.
- **Hidden browser tabs don't render Turbo visits.** Turbo waits for `requestAnimationFrame` before rendering, so in a hidden or background tab a form submission's page update appears only when the tab becomes visible. This is browser behaviour, not an app bug.
- **Killing a WSL run.** Cancellation kills `wsl.exe`. The Linux side is also bounded by `timeout` and `--die-with-parent`, but it may outlive the Windows process for up to the timeout.
- **Methods, HTTP services and CLI programs** are analyzed or listed but not recordable yet (labelled "planned" in the UI).
- **Repository URL** is stored only. Cloning isn't implemented.
- **Benchmarks** time in-process calls on this machine. Ruby memory isn't measured, and Python memory is the `tracemalloc` peak, which covers the Python heap only.
- **Dev job adapter** is `async` (in-process threads that only start sandbox child processes). Production config uses `solid_queue`, which needs its queue database set up.
