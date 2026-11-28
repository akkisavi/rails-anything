using System;
using System.Collections.Generic;

namespace Billing
{
    // Small invoice helpers used as the PortPilot C# demo source project.
    public static class Invoice
    {
        // Tax for an amount at a percentage rate; rejects negative amounts.
        public static double Tax(double amount, double ratePercent)
        {
            if (amount < 0)
                throw new ArgumentException("amount must not be negative", nameof(amount));
            return amount * ratePercent / 100.0;
        }

        // Amount plus tax.
        public static double Total(double amount, double ratePercent)
        {
            return amount + Tax(amount, ratePercent);
        }

        // Splits total cents into parts as evenly as possible; earlier parts get the remainder.
        public static int[] Split(int total, int parts)
        {
            if (parts <= 0)
                throw new ArgumentException("parts must be positive", nameof(parts));
            if (parts > 100000)
                throw new ArgumentException("parts must be at most 100000", nameof(parts));
            var result = new int[parts];
            for (int i = 0; i < parts; i++)
                result[i] = total / parts + (i < total % parts ? 1 : 0);
            return result;
        }

        // Running totals of the given amounts.
        public static List<int> RunningTotals(List<int> amounts)
        {
            var result = new List<int>();
            int sum = 0;
            foreach (var a in amounts)
            {
                sum += a;
                result.Add(sum);
            }
            return result;
        }

        // Label for a cent value, e.g. 12345 -> "$123.45".
        public static string Label(int cents)
        {
            return (cents < 0 ? "-" : "") + "$" + (Math.Abs((long)cents) / 100) + "." + (Math.Abs((long)cents) % 100).ToString("00");
        }
    }
}
