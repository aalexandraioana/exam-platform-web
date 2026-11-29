<?php

namespace App\Support\Math;

use NXP\Exception\DivisionByZeroException;
use NXP\MathExecutor;
use Throwable;

/**
 * A formula over a question's named values (D-057). Only whole numbers, the names, + − · : and
 * parentheses are allowed (Q-052; `*`, `×`, `/` are the same signs), plus gcd(…, …) and lcm(…, …)
 * with exactly two arguments. The whitelist is checked here, before the formula reaches the maths
 * library (D-013), so nothing else is ever evaluated. gcd and lcm are never value names.
 */
final class Expression
{
    private const NAME = '[A-Za-z][A-Za-z0-9_]*';

    private const FUNCTIONS = ['gcd', 'lcm'];

    /** The problem code of a formula, or null when it is valid: `invalid_formula` or `unknown_name`. */
    public static function problem(string $formula, array $names): ?string
    {
        $tokens = self::tokens($formula);
        if ($tokens === null) {
            return 'invalid_formula';
        }
        foreach ($tokens as $token) {
            if (self::isName($token) && ! in_array($token, $names, true)) {
                return 'unknown_name';
            }
        }

        return null;
    }

    /** The names a valid formula uses. @return list<string> */
    public static function names(string $formula): array
    {
        return array_values(array_unique(array_filter(
            self::tokens($formula) ?? [],
            fn (string $token) => self::isName($token),
        )));
    }

    /** @param  array<string, int>  $values */
    public static function evaluate(string $formula, array $values): int|float
    {
        if ($code = self::problem($formula, array_keys($values))) {
            throw new MathException($code);
        }

        $executor = new MathExecutor;
        $executor->setVars($values);
        $executor->addFunction('gcd', fn ($a, $b) => self::gcd(self::whole($a), self::whole($b)));
        $executor->addFunction('lcm', function ($a, $b) {
            [$a, $b] = [self::whole($a), self::whole($b)];

            return $a === 0 || $b === 0 ? 0 : intdiv(abs($a * $b), self::gcd($a, $b));
        });
        try {
            // A function name stays glued to its bracket: "gcd(a , b)".
            return $executor->execute(preg_replace('/\b(gcd|lcm) \(/', '$1(', implode(' ', self::tokens($formula))), false);
        } catch (DivisionByZeroException) {
            throw new MathException('division_by_zero');
        } catch (Throwable) {
            throw new MathException('invalid_formula');
        }
    }

    private static function isName(string $token): bool
    {
        return preg_match('/^'.self::NAME.'$/', $token) && ! in_array($token, self::FUNCTIONS, true);
    }

    private static function whole(int|float $value): int
    {
        if ((float) $value !== floor((float) $value) || abs((float) $value) > PHP_INT_MAX / 2) {
            throw new MathException('invalid_formula');
        }

        return (int) $value;
    }

    private static function gcd(int $a, int $b): int
    {
        [$a, $b] = [abs($a), abs($b)];
        while ($b !== 0) {
            [$a, $b] = [$b, $a % $b];
        }

        return $a;
    }

    /**
     * Splits a formula into tokens and checks its shape (operand, operator, operand…, balanced
     * parentheses, unary minus or plus before an operand, gcd/lcm followed by a bracket holding
     * exactly two arguments). Null when it isn't plain arithmetic.
     *
     * @return list<string>|null
     */
    private static function tokens(string $formula): ?array
    {
        $normalised = strtr($formula, ['·' => '*', '×' => '*', ':' => '/', '−' => '-']);
        if (! preg_match_all('/\G\s*(\d+|'.self::NAME.'|[-+*\/(),])\s*/', $normalised, $matches)) {
            return null;
        }
        if (implode('', $matches[0]) !== $normalised) {
            return null; // something outside the whitelist
        }

        $tokens = $matches[1];
        $expectOperand = true;
        // One entry per open bracket: null for a plain group, or the commas seen so far in a call.
        $open = [];
        $call = false;  // the next token is a call's own bracket
        foreach ($tokens as $i => $token) {
            if ($call) {
                $call = false;

                continue;
            }
            if ($expectOperand) {
                if ($token === '(') {
                    $open[] = null;
                } elseif (in_array($token, self::FUNCTIONS, true)) {
                    if (($tokens[$i + 1] ?? null) !== '(') {
                        return null;
                    }
                    $open[] = 0;
                    $call = true;
                } elseif ($token === '-' || $token === '+') {
                    // unary sign: still expecting an operand
                } elseif (preg_match('/^(\d+|'.self::NAME.')$/', $token)) {
                    $expectOperand = false;
                } else {
                    return null;
                }
            } elseif ($token === ')' && $open !== []) {
                if (end($open) !== null && end($open) !== 1) {
                    return null;    // a call needs exactly two arguments
                }
                array_pop($open);
            } elseif ($token === ',' && $open !== [] && end($open) === 0) {
                $open[array_key_last($open)] = 1;
                $expectOperand = true;
            } elseif (in_array($token, ['+', '-', '*', '/'], true)) {
                $expectOperand = true;
            } else {
                return null;
            }
        }

        return $expectOperand || $open !== [] ? null : $tokens;
    }
}
