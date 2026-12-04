# frozen_string_literal: true

# Reference Ruby port of fixtures/todo_cli/todo.py, used by cli.test.js.
module Cli
  class Todo
    FILE = ENV.fetch("TODO_FILE", "todos.json")

    def self.call(argv)
      if argv.empty?
        warn "usage: todo add|list|done|import"
        return 2
      end
      cmd, *args = argv
      items = File.exist?(FILE) ? JSON.parse(File.read(FILE)) : []
      case cmd
      when "add"
        if args.empty?
          warn "todo add: text required"
          return 1
        end
        items << { "text" => args.join(" "), "done" => false }
        save(items)
        puts "added ##{items.size}"
      when "list"
        puts "nothing to do" if items.empty?
        items.each_with_index { |it, i| puts "#{i + 1}. [#{it['done'] ? 'x' : ' '}] #{it['text']}" }
      when "done"
        n = Integer(args.first)
        items[n - 1]["done"] = true
        save(items)
        puts "done ##{n}"
      when "import"
        new = $stdin.each_line.map(&:strip).reject(&:empty?)
        items.concat(new.map { |t| { "text" => t, "done" => false } })
        save(items)
        puts "imported #{new.size}"
      else
        warn "todo: unknown command #{cmd.inspect.tr('"', "'")}"
        return 2
      end
      0
    end

    def self.save(items)
      File.write(FILE, "#{JSON.pretty_generate(items)}\n")
    end
  end
end
