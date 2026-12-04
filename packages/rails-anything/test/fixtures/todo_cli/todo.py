"""todo: a tiny CLI. Commands: add <text...>, list, done <n>, import (lines on stdin)."""
import json
import os
import sys

FILE = os.environ.get("TODO_FILE", "todos.json")


def load():
    return json.load(open(FILE)) if os.path.exists(FILE) else []


def save(items):
    with open(FILE, "w") as f:
        json.dump(items, f, indent=2)
        f.write("\n")


def main(argv):
    if not argv:
        print("usage: todo add|list|done|import", file=sys.stderr)
        return 2
    cmd, args = argv[0], argv[1:]
    items = load()
    if cmd == "add":
        if not args:
            print("todo add: text required", file=sys.stderr)
            return 1
        items.append({"text": " ".join(args), "done": False})
        save(items)
        print(f"added #{len(items)}")
    elif cmd == "list":
        if not items:
            print("nothing to do")
        for i, it in enumerate(items, 1):
            print(f"{i}. [{'x' if it['done'] else ' '}] {it['text']}")
    elif cmd == "done":
        n = int(args[0])
        items[n - 1]["done"] = True
        save(items)
        print(f"done #{n}")
    elif cmd == "import":
        new = [line.strip() for line in sys.stdin if line.strip()]
        items += [{"text": t, "done": False} for t in new]
        save(items)
        print(f"imported {len(new)}")
    else:
        print(f"todo: unknown command {cmd!r}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
