module ApplicationHelper
  BADGE_TONES = {
    "succeeded" => "pass", "pass" => "pass", "PASS" => "pass", "approved" => "pass", "validated" => "pass", "analyzed" => "pass", "low" => "pass",
    "failed" => "fail", "fail" => "fail", "FAIL" => "fail", "high" => "fail",
    "running" => "info", "queued" => "neutral", "medium" => "warn", "cancelled" => "warn", "skip" => "neutral",
    "recorded" => "info", "task_generated" => "info", "implemented" => "accent", "pending" => "neutral",
    "original" => "neutral", "shadow" => "warn", "migrated" => "accent", "not_analyzed" => "neutral"
  }.freeze

  def badge(text, tone: nil, title: nil)
    tone ||= BADGE_TONES.fetch(text.to_s, "neutral")
    tag.span(text.to_s.humanize(capitalize: false), class: "badge badge-#{tone}", title: title)
  end

  def gate_badge(gate)
    tag.span(gate.verdict, class: "badge badge-#{gate.passed? ? 'pass' : 'fail'} text-xs", aria: { label: "Gate #{gate.verdict}" })
  end

  def format_ns(ns)
    return "—" if ns.nil?

    ns = ns.to_f
    if ns < 1_000 then "#{ns.round} ns"
    elsif ns < 1_000_000 then "#{(ns / 1_000).round(1)} µs"
    elsif ns < 1_000_000_000 then "#{(ns / 1_000_000).round(2)} ms"
    else "#{(ns / 1_000_000_000).round(2)} s"
    end
  end

  def format_duration(seconds)
    return "—" if seconds.nil?

    seconds < 60 ? "#{seconds.round(1)}s" : "#{(seconds / 60).floor}m #{(seconds % 60).round}s"
  end

  def pretty_json(value) = JSON.pretty_generate(value)
  def compact_json(value, limit = 80) = JSON.generate(value).truncate(limit)

  def outcome_text(outcome)
    return "—" if outcome.blank?

    outcome["kind"] == "raise" ? "raises #{outcome['type']}: #{outcome['message']}" : compact_json(outcome["value"], 100)
  end

  def percent_bar(value, total, tone: "accent")
    pct = total.to_i.zero? ? 0 : (value * 100.0 / total).round
    tag.div(class: "h-1.5 w-full overflow-hidden rounded-full bg-sunken", role: "progressbar",
            aria: { valuenow: pct, valuemin: 0, valuemax: 100 }) do
      tag.div(class: "h-full rounded-full bg-#{tone}", style: "width: #{pct}%")
    end
  end

  def time_ago(time) = time ? tag.time("#{time_ago_in_words(time)} ago", datetime: time.iso8601, title: time.to_fs(:long)) : "—"
end
