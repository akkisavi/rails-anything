# Reference Ruby ports of samples/strings_php/strings.php (PHP demo).
class InvalidArgumentException < StandardError; end

module Migrated
  def self.titleCase(s)
    s.strip.downcase(:ascii).gsub(/(?:\A|[ \t\r\n\v\f])[a-z]/) { |m| m.upcase(:ascii) }
  end

  def self.greet(name, title = nil)
    who = titleCase(name)
    who = "#{titleCase(title)} #{who}" unless title.nil?
    "Hello, #{who}!"
  end

  def self.divide(a, b)
    raise InvalidArgumentException, "b must be non-zero" if b.zero?

    ((a % b).zero? ? (a / b).to_f : a.to_f / b).round(3) # PHP int/int is an exact int when divisible
  end

  def self.average(xs)
    return 0.0 if xs.empty?

    xs.sum.fdiv(xs.length)
  end

  def self.shout(text, times = 2)
    line = text.upcase(:ascii) + "!"
    times.times { puts line }
    line.bytesize * times
  end
end
