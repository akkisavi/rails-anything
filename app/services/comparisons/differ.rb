module Comparisons
  # Compares one recorded original outcome with one migrated outcome.
  # Every normalisation applied is reported in `notes`, so nothing is ignored silently.
  class Differ
    Result = Struct.new(:passed, :differences, :notes, keyword_init: true)

    def self.call(original:, migrated:, settings:) = new(settings).call(original, migrated)

    def initialize(settings)
      @settings = settings
      @notes = []
      @differences = []
    end

    def call(original, migrated)
      original = normalize(original)
      migrated = normalize(migrated)
      compare_outcome(original.fetch("outcome", {}), migrated.fetch("outcome", {}))
      compare_output(original, migrated)
      compare_effects(Array(original["effects"]), Array(migrated["effects"]))
      Result.new(passed: @differences.empty?, differences: @differences, notes: @notes.uniq)
    end

    private

    def diff(path, kind, original, migrated)
      @differences << { "path" => path, "kind" => kind, "original" => original, "migrated" => migrated }
    end

    def compare_outcome(orig, mig)
      if orig["kind"] != mig["kind"]
        diff("outcome", "changed", describe(orig), describe(mig))
      elsif orig["kind"] == "raise"
        compare_exception(orig, mig)
      else
        compare_value("$", orig["value"], mig["value"])
      end
    end

    def describe(outcome)
      outcome["kind"] == "raise" ? "raises #{outcome['type']}: #{outcome['message']}" : "returns #{JSON.generate(outcome['value'])}"
    end

    def compare_exception(orig, mig)
      expected = @settings.fetch("exception_map", {}).fetch(orig["type"], orig["type"])
      @notes << "exception map: #{orig['type']} → #{expected}" if expected != orig["type"]
      matches = expected.end_with?("*") ? mig["type"].to_s.start_with?(expected.delete_suffix("*")) : mig["type"] == expected
      diff("exception.type", "changed", orig["type"], mig["type"]) unless matches
      return unless @settings["compare_exception_messages"]

      diff("exception.message", "changed", orig["message"], mig["message"]) if orig["message"] != mig["message"]
    end

    def compare_value(path, a, b)
      # Two exact doubles written in different notations ("2296835809958952700" vs "2.2968358099589527e+18").
      if exact_float?(a) && exact_float?(b)
        diff(path, "changed", a, b) unless Float(a["$float"]) == Float(b["$float"])
        return
      end

      if a.is_a?(Hash) && b.is_a?(Hash) && !tagged?(a) && !tagged?(b)
        compare_hash(path, a, b)
      elsif a.is_a?(Array) && b.is_a?(Array)
        a.each_with_index { |item, i| i < b.size ? compare_value("#{path}[#{i}]", item, b[i]) : diff("#{path}[#{i}]", "missing", item, nil) }
        b.drop(a.size).each_with_index { |item, i| diff("#{path}[#{a.size + i}]", "unexpected", nil, item) }
      elsif a.is_a?(Float) && b.is_a?(Float) && @settings["float_tolerance"].present?
        tol = @settings["float_tolerance"].to_f
        @notes << "float tolerance ±#{tol}"
        diff(path, "changed", a, b) if (a - b).abs > tol
      elsif a.class != b.class && (a.is_a?(Numeric) || b.is_a?(Numeric))
        diff(path, "type", type_label(a), type_label(b)) # 1 vs 1.0 is a real difference
        diff(path, "changed", a, b) if a != b
      elsif a != b
        diff(path, "changed", a, b)
      end
    end

    def compare_hash(path, a, b)
      (a.keys - b.keys).each { |k| diff("#{path}.#{k}", "missing", a[k], nil) }
      (b.keys - a.keys).each { |k| diff("#{path}.#{k}", "unexpected", nil, b[k]) }
      (a.keys & b.keys).each { |k| compare_value("#{path}.#{k}", a[k], b[k]) }
      # Python dicts keep insertion order; "exact" treats a different key order as a difference.
      return unless @settings["strategy"] == "exact" && a.keys.sort == b.keys.sort && a.keys != b.keys

      diff(path, "order", a.keys, b.keys)
    end

    def compare_output(orig, mig)
      if @settings["ignore_stdout"]
        @notes << "stdout/stderr not compared (ignore_stdout)"
        return
      end
      diff("stdout", "changed", orig["stdout"], mig["stdout"]) if orig["stdout"].to_s != mig["stdout"].to_s
      diff("stderr", "changed", orig["stderr"], mig["stderr"]) if orig["stderr"].to_s != mig["stderr"].to_s
    end

    def compare_effects(orig, mig)
      by_path = ->(list) { list.index_by { |e| e["path"] } }
      a = by_path.(orig)
      b = by_path.(mig)
      (a.keys - b.keys).each { |p| diff("effects.#{p}", "missing", a[p], nil) }
      (b.keys - a.keys).each { |p| diff("effects.#{p}", "unexpected", nil, b[p]) }
      (a.keys & b.keys).each { |p| diff("effects.#{p}", "changed", a[p], b[p]) if a[p]["sha256"] != b[p]["sha256"] }
    end

    def normalize(data)
      rules = Array(@settings["regex_replace"]).select { |r| r["pattern"].present? }
      return data if rules.empty?

      @notes << "regex normalizers: #{rules.map { |r| "/#{r['pattern']}/ → #{r['replacement']}" }.join(', ')}"
      deep_map_strings(data) do |s|
        rules.reduce(s) { |acc, r| acc.gsub(Regexp.new(r["pattern"], timeout: 0.5), r["replacement"].to_s) }
      end
    end

    def deep_map_strings(value, &block)
      case value
      when String then yield(value)
      when Array then value.map { |v| deep_map_strings(v, &block) }
      when Hash then value.transform_values { |v| deep_map_strings(v, &block) }
      else value
      end
    end

    def exact_float?(v) = v.is_a?(Hash) && v.size == 1 && v["$float"].is_a?(String) && v["$float"].match?(/\A-?[\d.]+(e[+-]?\d+)?\z/i)
    def tagged?(h) = h.size == 1 && h.keys.first.to_s.start_with?("$")
    def type_label(v) = v.is_a?(Integer) ? "int" : v.is_a?(Float) ? "float" : v.class.name.downcase
  end
end
