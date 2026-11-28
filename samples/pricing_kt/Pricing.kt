// Price after a percentage discount; rejects percentages outside 0..100.
fun applyDiscount(price: Double, percent: Int): Double {
    if (percent < 0 || percent > 100) {
        throw IllegalArgumentException("percent out of range: $percent")
    }
    return price * (100 - percent) / 100.0
}

fun total(price: Double, qty: Int, percent: Int): Double = applyDiscount(price, percent) * qty

// Splits total into parts as evenly as possible; earlier parts take the remainder.
fun splitUnits(total: Int, parts: Int): List<Int> {
    require(parts in 1..1000) { "parts must be 1..1000" }
    val base = total / parts
    val rem = total % parts
    return List(parts) { i -> if (i < rem) base + 1 else base }
}

fun average(xs: IntArray): Double {
    var sum = 0.0
    for (x in xs) {
        sum += x
    }
    return sum / xs.size
}

fun label(cents: Int): String {
    val abs = Math.abs(cents.toLong())
    return (if (cents < 0) "-" else "") + "$" + (abs / 100) + "." + (abs % 100).toString().padStart(2, '0')
}
