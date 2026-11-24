# Reference Ruby ports of samples/textkit_py/textkit.py, used by the demo seed and specs.
# Paste one method (inside `module Migrated`) into a unit's "Submit Ruby" form to try it.
module Migrated
  UNITS = { "h" => 3600, "m" => 60, "s" => 1 }.freeze

  def self.slugify(text, sep = "-")
    text.downcase.scan(/[a-z0-9]+/).join(sep)
  end

  def self.parse_duration(spec)
    spec = spec.strip.downcase
    raise ArgumentError, "empty duration" if spec.empty?

    total = 0
    pos = 0
    spec.scan(/(\d+)([hms])/) do
      match = Regexp.last_match
      raise ArgumentError, "invalid duration: '#{spec}'" if match.begin(0) != pos

      total += match[1].to_i * UNITS.fetch(match[2])
      pos = match.end(0)
    end
    raise ArgumentError, "invalid duration: '#{spec}'" if pos != spec.length

    total
  end

  def self.word_frequencies(text, top = 3)
    raise ArgumentError, "top must be >= 0" if top.negative?

    counts = text.downcase.scan(/[a-z']+/).tally
    ranked = counts.sort_by { |word, count| [ -count, word ] }
    ranked.first([ top, ranked.size ].min).map { |word, count| [ word, count ] } # Python slicing accepts any int
  end

  def self.mean(values)
    raise ZeroDivisionError, "division by zero" if values.empty?

    python_sum(values) / values.length.to_f
  end

  # CPython 3.14 sum(): leading ints are summed exactly, the first non-int is added plainly,
  # then every later item is added with Neumaier compensation. Ruby's Array#sum compensates
  # from the first float on, so it can differ in the last bit (found by PortPilot fuzzing).
  def self.python_sum(values)
    index = values.index { |v| !v.is_a?(Integer) } || values.length
    int_total = values[0...index].sum
    return int_total if index == values.length

    total = int_total + values[index] # raises TypeError for non-numbers, like Python
    comp = 0.0
    values[(index + 1)..].each do |item|
      x = item.is_a?(Integer) ? item.to_f : item
      t = total + x
      comp += total.abs >= x.abs ? (total - t) + x : (x - t) + total
      total = t
    end
    comp.nonzero? && comp.finite? ? total + comp : total
  end

  def self.save_summary(name, text)
    raise ArgumentError, "bad name" unless name.match?(/\A[a-z0-9_-]+\z/)

    first = text.split(".", 2).first.to_s.strip
    Dir.mkdir("summaries") unless Dir.exist?("summaries")
    data = "#{first}\n".b
    File.binwrite(File.join("summaries", "#{name}.txt"), data)
    puts "saved #{name}"
    data.bytesize
  end

  def self.headline(text)
    top = word_frequencies(text, 1)
    top.empty? ? "" : slugify(top[0][0])
  end

  def self.pairwise_overlap(words)
    groups = words.group_by { |w| w[0, 1] }
    groups.values.sum { |g| g.size * (g.size - 1) / 2 }
  end
end
