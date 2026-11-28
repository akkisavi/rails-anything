# frozen_string_literal: true

require "json"

# Ruby port of vercel/ms 2.1.3 (MIT, Vercel, Inc.).
# JavaScript has one number type (IEEE double); `js` and `js_s` mirror how JS
# keeps and prints numbers so outputs match the original byte for byte.
module Ms
  S = 1000
  M = S * 60
  H = M * 60
  D = H * 24
  W = D * 7
  Y = D * 365.25

  # The original matches /^(-?(?:\d+)?\.?\d+) *(units...)?$/i. Here the number part
  # is a byte scan (`number_end`) and the unit part a hash lookup on the rest of the
  # string after spaces: the same matches, without a case-insensitive alternation.

  UNIT = {}
  { Y => %w[years year yrs yr y], W => %w[weeks week w], D => %w[days day d],
    H => %w[hours hour hrs hr h], M => %w[minutes minute mins min m],
    S => %w[seconds second secs sec s], 1 => %w[milliseconds millisecond msecs msec ms] }
    .each { |mult, names| names.each { |n| UNIT[n] = mult } }
  UNIT[""] = 1
  UNIT.freeze

  def self.default(val, options = nil)
    options ||= {}
    if val.is_a?(String) && !val.empty?
      parse(val)
    elsif val.is_a?(Numeric) && val.to_f.finite?
      long = options.is_a?(Hash) && (options["long"] || options[:long])
      long ? fmt_long(val) : fmt_short(val)
    else
      raise "val is not a non-empty string or a valid number. val=#{JSON.generate(val)}"
    end
  end

  def self.parse(str)
    return nil if str.length > 100

    e = number_end(str)
    return nil unless e

    i = e
    i += 1 while str.getbyte(i) == 32 # spaces only, like the original's " *"
    unit = str.byteslice(i, str.bytesize - i)
    mult = UNIT[unit] || (unit.ascii_only? && UNIT[unit.downcase])
    return nil unless mult

    js(str.byteslice(0, e).to_f * mult)
  end

  # Byte index where -?\d*\.?\d+ (anchored at the start) ends, or nil if it doesn't match.
  def self.number_end(str)
    i = str.getbyte(0) == 45 ? 1 : 0 # "-"
    j = i
    j += 1 while (b = str.getbyte(j)) && b >= 48 && b <= 57
    if str.getbyte(j) == 46 # "."
      k = j + 1
      k += 1 while (b = str.getbyte(k)) && b >= 48 && b <= 57
      return k if k > j + 1
    end
    j > i ? j : nil
  end

  def self.fmt_short(ms)
    abs = ms.abs
    return "#{js_s(round(ms.fdiv(D)))}d" if abs >= D
    return "#{js_s(round(ms.fdiv(H)))}h" if abs >= H
    return "#{js_s(round(ms.fdiv(M)))}m" if abs >= M
    return "#{js_s(round(ms.fdiv(S)))}s" if abs >= S

    "#{js_s(ms)}ms"
  end

  def self.fmt_long(ms)
    abs = ms.abs
    return plural(ms, abs, D, "day") if abs >= D
    return plural(ms, abs, H, "hour") if abs >= H
    return plural(ms, abs, M, "minute") if abs >= M
    return plural(ms, abs, S, "second") if abs >= S

    "#{js_s(ms)} ms"
  end

  def self.plural(ms, abs, n, name)
    "#{js_s(round(ms.fdiv(n)))} #{name}#{abs >= n * 1.5 ? 's' : ''}"
  end

  # JS Math.round: halves round toward +Infinity.
  def self.round(x)
    (x + 0.5).floor
  end

  def self.js(x)
    x = x.to_f
    return x if x.nan? || x.infinite? || (x.zero? && (1.0 / x).negative?)

    x == x.floor && x.abs <= 2**53 ? x.to_i : x
  end

  # JS Number#toString for finite numbers.
  def self.js_s(n)
    n = js(n)
    return n.to_s if n.is_a?(Integer)
    return "0" if n.zero?

    sign = n.negative? ? "-" : ""
    digits = shortest_digits(n.abs)
    e = digits[1] # decimal exponent: value = 0.d1d2... * 10**e
    d = digits[0]
    k = d.length
    if k <= e && e <= 21
      sign + d + ("0" * (e - k))
    elsif e.positive? && e <= 21
      sign + d[0, e] + "." + d[e..]
    elsif e > -6 && e <= 0
      sign + "0." + ("0" * -e) + d
    else
      ex = e - 1
      m = k == 1 ? d : "#{d[0]}.#{d[1..]}"
      "#{sign}#{m}e#{ex.negative? ? '-' : '+'}#{ex.abs}"
    end
  end

  # Shortest round-trip digits of a positive float, and exponent e with value = 0.DIGITS * 10**e.
  def self.shortest_digits(f)
    s = f.to_s # Ruby prints the shortest round-trip repr
    if s.include?("e")
      m, ex = s.split("e")
      ex = ex.to_i
    else
      m = s
      ex = 0
    end
    int, frac = m.split(".")
    frac = "" if frac == "0"
    all = int + frac
    lead = all.length - all.sub(/\A0+/, "").length
    all = all.sub(/\A0+/, "").sub(/0+\z/, "")
    [all, int.length - lead + ex]
  end
end
