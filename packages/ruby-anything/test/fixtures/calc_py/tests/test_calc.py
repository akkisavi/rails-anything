import unittest

from calc import price_with_tax, slugify


class CalcTest(unittest.TestCase):
    def test_slugify(self):
        self.assertEqual(slugify("Hello, World!"), "hello-world")
        self.assertEqual(slugify("Ruby on Rails", "_"), "ruby_on_rails")

    def test_price(self):
        self.assertEqual(price_with_tax(1000, 20), 1200)
        self.assertEqual(price_with_tax(1050, 10), 1155)
