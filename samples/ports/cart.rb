# Reference Ruby ports of samples/cart_ts/cart.ts (TypeScript demo).
# JavaScript has one number type (IEEE double), so arithmetic here goes through `js`,
# which mirrors it: NaN/Infinity/-0 survive and integral doubles read as Integers.
module Migrated
  def self.js(x)
    x = x.to_f
    return x if x.nan? || x.infinite? || (x.zero? && (1.0 / x).negative?)

    x == x.floor && x.abs <= 2**53 ? x.to_i : x
  end

  # How JS prints a number inside a template string.
  def self.js_s(n)
    n = js(n)
    return "NaN" if n.is_a?(Float) && n.nan?
    return (n.positive? ? "Infinity" : "-Infinity") if n.is_a?(Float) && n.infinite?
    return "0" if n.is_a?(Float) && n.zero?

    n.to_s
  end

  def self.lineTotal(qty, unit_cents)
    integer = qty.is_a?(Numeric) && qty.to_f.finite? && qty == qty.floor
    raise RangeError, "invalid quantity: #{js_s(qty)}" if !integer || qty.negative?

    js(qty.to_f * unit_cents.to_f)
  end

  def self.applyCoupon(total_cents, code)
    normalized = code.strip.upcase
    return total_cents if normalized.empty?
    return js([ 0, total_cents - 1000 ].max) if normalized == "TENOFF"
    return js((total_cents / 2.0 + 0.5).floor) if normalized == "HALF" # Math.round: .5 rounds up

    raise "unknown coupon: #{normalized}"
  end

  def self.formatPrice(cents)
    c = cents.to_f
    sign = c.negative? ? "-" : ""
    abs = c.abs
    dollars = abs.nan? ? Float::NAN : (abs / 100).floor
    rest = abs.nan? ? Float::NAN : js(abs % 100)
    "#{sign}$#{js_s(dollars)}.#{js_s(rest).rjust(2, '0')}"
  end

  def self.checkoutSummary(lines, code)
    raise TypeError, "lines.reduce is not a function" unless lines.is_a?(Array)

    subtotal = lines.reduce(0) { |sum, (qty, unit)| js(sum + lineTotal(qty, unit)) }
    formatPrice(applyCoupon(subtotal, code))
  end
end
