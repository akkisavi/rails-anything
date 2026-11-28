<?php
// Small PHP helpers used as the PortPilot PHP demo source project.

function titleCase(string $s): string {
    return ucwords(strtolower(trim($s)));
}

function greet(string $name, ?string $title = null): string {
    $who = titleCase($name);
    if ($title !== null) {
        $who = titleCase($title) . " " . $who;
    }
    return "Hello, " . $who . "!";
}

function divide(int $a, int $b): float {
    if ($b === 0) {
        throw new InvalidArgumentException("b must be non-zero");
    }
    return round($a / $b, 3);
}

function average(array $xs): float {
    if (count($xs) === 0) {
        return 0.0;
    }
    return array_sum($xs) / count($xs);
}

function shout(string $text, int $times = 2): int {
    $line = strtoupper($text) . "!";
    for ($i = 0; $i < $times; $i++) {
        echo $line, "\n";
    }
    return strlen($line) * $times;
}
