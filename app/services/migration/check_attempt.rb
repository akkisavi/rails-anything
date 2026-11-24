require "open3"

module Migration
  # Static checks on submitted Ruby, stored on the attempt for the gate.
  # `ruby -wc` only parses (BEGIN blocks and code are not executed), so this is safe outside the sandbox.
  class CheckAttempt
    def self.call(attempt) = new(attempt).call

    def initialize(attempt)
      @attempt = attempt
    end

    def call
      checks = syntax_check.merge("significant_lines" => significant_lines(@attempt.code))
      @attempt.update!(checks: checks)
      checks
    end

    # Non-blank, non-comment lines: the size measure for the port-size gate check.
    def self.significant_lines(code)
      code.lines.count { |l| (s = l.strip).present? && !s.start_with?("#") }
    end

    private

    def significant_lines(code) = self.class.significant_lines(code)

    def syntax_check
      Dir.mktmpdir("portpilot-check-") do |dir|
        path = File.join(dir, "attempt.rb")
        File.write(path, @attempt.code)
        _out, err, status = Open3.capture3({ "PATH" => File.dirname(RbConfig.ruby) }, RbConfig.ruby, "-wc", path,
                                           unsetenv_others: true, chdir: dir)
        messages = err.lines.map { |l| l.sub(path, "attempt.rb").strip }.reject(&:empty?)
        { "syntax_ok" => status.success?, "warnings" => messages.first(20) }
      end
    end
  end
end
