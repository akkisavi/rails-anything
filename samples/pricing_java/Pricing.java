import java.util.Locale;

public class Pricing {
    // Price after a percentage discount; rejects percentages outside 0..100.
    public static double applyDiscount(double price, int percent) {
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("percent out of range: " + percent);
        }
        return price * (100 - percent) / 100.0;
    }

    public static double total(double price, int qty, int percent) {
        return applyDiscount(price, percent) * qty;
    }

    // Splits total into parts as evenly as possible; earlier parts take the remainder.
    public static int[] splitUnits(int total, int parts) {
        if (parts <= 0 || parts > 1000) {
            throw new IllegalArgumentException("parts must be 1..1000");
        }
        int base = total / parts;
        int rem = total % parts;
        int[] out = new int[parts];
        for (int i = 0; i < parts; i++) {
            out[i] = i < rem ? base + 1 : base;
        }
        return out;
    }

    public static double average(int[] xs) {
        double sum = 0.0;
        for (int x : xs) {
            sum += x;
        }
        return sum / xs.length;
    }

    public static String label(int cents) {
        long abs = Math.abs((long) cents);
        return String.format(Locale.ROOT, "%s$%d.%02d", cents < 0 ? "-" : "", abs / 100, abs % 100);
    }
}
