<?php

use App\Support\Math\Expression;
use App\Support\Math\MathException;

// D-013, Q-052: whole numbers, the question's names, + − · : and parentheses (also * × /),
// and gcd(…, …) / lcm(…, …) with exactly two arguments.

it('evaluates formulas with school and programming signs', function (string $formula, int|float $expected) {
    expect(Expression::evaluate($formula, ['p' => 3, 'q' => 5, 'k' => 4]))->toEqual($expected);
})->with([
    ['(p + q) * k', 32],
    ['p · k', 12],
    ['p × k', 12],
    ['12 : k', 3],
    ['12 / k', 3],
    ['p − q', -2],
    ['-p + q', 2],
    ['7 : 2', 3.5],
]);

it('accepts a valid formula and reports none', function () {
    expect(Expression::problem('(p + q) · k', ['p', 'q', 'k']))->toBeNull();
});

it('refuses anything that is not plain arithmetic on known names', function (string $formula, string $code) {
    expect(Expression::problem($formula, ['p', 'q']))->toBe($code);
})->with([
    ['', 'invalid_formula'],
    ['   ', 'invalid_formula'],
    ['sin(p)', 'invalid_formula'],
    ['p ^ 2', 'invalid_formula'],
    ['p % 2', 'invalid_formula'],
    ['2p', 'invalid_formula'],
    ['p q', 'invalid_formula'],
    ['(p + q', 'invalid_formula'],
    ['p +', 'invalid_formula'],
    ['2,5 * p', 'invalid_formula'],
    ['system("ls")', 'invalid_formula'],
    ['$p', 'invalid_formula'],
    ['p + r', 'unknown_name'],
]);

it('never evaluates a refused formula', function () {
    Expression::evaluate('sin(1)', []);
})->throws(MathException::class);

it('turns a division by zero into a math error, not a crash', function () {
    try {
        Expression::evaluate('p : (q - q)', ['p' => 1, 'q' => 2]);
        $this->fail('expected a MathException');
    } catch (MathException $e) {
        expect($e->code)->toBe('division_by_zero');
    }
});

it('computes gcd and lcm of two arguments', function (string $formula, int $expected) {
    expect(Expression::evaluate($formula, ['a' => 12, 'b' => 18]))->toEqual($expected);
})->with([
    ['gcd(a, b)', 6],
    ['lcm(a, b)', 36],
    ['gcd(a,b) · 2', 12],
    ['lcm(a + 1, b) : 3', 78],
    ['gcd(lcm(a, b), 24)', 12],
    ['gcd(7, 13)', 1],
    ['lcm(97, 89)', 8633],
]);

it('reports the names used inside gcd and lcm, not the function names', function () {
    expect(Expression::names('gcd(a, b) + lcm(a, c)'))->toEqualCanonicalizing(['a', 'b', 'c'])
        ->and(Expression::problem('gcd(a, b)', ['a', 'b']))->toBeNull()
        ->and(Expression::problem('gcd(a, r)', ['a', 'b']))->toBe('unknown_name');
});

it('refuses gcd and lcm used any other way', function (string $formula) {
    expect(Expression::problem($formula, ['a', 'b', 'c']))->toBe('invalid_formula');
})->with([
    ['gcd(a)'], ['gcd(a, b, c)'], ['gcd()'], ['gcd a, b'], ['gcd'], ['a, b'], ['(a, b)'],
    ['gcd(a, )'], ['GCD(a, b)'], ['max(a, b)'], ['pow(a, b)'], ['gcd(a b)'], ['a gcd(a, b)'],
]);
