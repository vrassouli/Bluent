using System.Text.RegularExpressions;

namespace Bluent.UI.Components;

internal sealed class MaskedFieldMask
{
    private readonly Regex _completeMatcher;

    private MaskedFieldMask(
        string pattern,
        IReadOnlyList<IReadOnlyList<MaskedFieldMaskToken>> paths,
        Regex completeMatcher)
    {
        Pattern = pattern;
        Paths = paths;
        _completeMatcher = completeMatcher;
    }

    public string Pattern { get; }

    public IReadOnlyList<IReadOnlyList<MaskedFieldMaskToken>> Paths { get; }

    public bool IsComplete(string value) => _completeMatcher.IsMatch(value);

    public static MaskedFieldMask Parse(string pattern)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(pattern);

        if (pattern.Length > 512)
            throw new ArgumentException("A MaskedField mask cannot exceed 512 characters.", nameof(pattern));

        Regex matcher;
        try
        {
            matcher = new Regex(pattern, RegexOptions.CultureInvariant, TimeSpan.FromMilliseconds(100));
        }
        catch (ArgumentException exception)
        {
            throw new ArgumentException($"The mask '{pattern}' is not a valid regular expression.", nameof(pattern), exception);
        }

        var parser = new Parser(pattern);
        var paths = parser.Parse();

        if (paths.Count == 0)
            throw new ArgumentException($"The mask '{pattern}' does not describe an editable input.", nameof(pattern));

        return new MaskedFieldMask(pattern, paths, matcher);
    }

    private sealed class Parser
    {
        private const int MaxRepeat = 64;
        private const int MaxPaths = 256;
        private const int MaxPathLength = 256;

        private readonly string _pattern;
        private int _position;
        private int _groupDepth;

        public Parser(string pattern) => _pattern = pattern;

        public List<IReadOnlyList<MaskedFieldMaskToken>> Parse()
        {
            if (_pattern[0] == '^')
                _position++;

            var paths = ParseAlternatives(grouped: false);

            if (_position < _pattern.Length && _pattern[_position] == '$')
                _position++;

            if (_position != _pattern.Length)
                throw Unsupported($"Unexpected character '{_pattern[_position]}' at position {_position}.");

            return paths
                .Select(path => (IReadOnlyList<MaskedFieldMaskToken>)path.ToArray())
                .ToList();
        }

        private List<List<MaskedFieldMaskToken>> ParseAlternatives(bool grouped)
        {
            var alternatives = new List<List<MaskedFieldMaskToken>>();
            var currentPaths = new List<List<MaskedFieldMaskToken>> { new() };

            while (_position < _pattern.Length)
            {
                var character = _pattern[_position];

                if (character == ')')
                {
                    if (!grouped)
                        throw Unsupported($"Unexpected closing group at position {_position}.");

                    break;
                }

                if (character == '$' && !grouped)
                    break;

                if (character == '|')
                {
                    alternatives.AddRange(currentPaths);
                    currentPaths = new List<List<MaskedFieldMaskToken>> { new() };
                    _position++;
                    continue;
                }

                var atomPaths = ParseQuantifiedAtom();
                currentPaths = Concatenate(currentPaths, atomPaths);
            }

            if (grouped && (_position >= _pattern.Length || _pattern[_position] != ')'))
                throw Unsupported("A group is not closed.");

            alternatives.AddRange(currentPaths);
            EnsurePathLimit(alternatives);

            return alternatives;
        }

        private List<List<MaskedFieldMaskToken>> ParseQuantifiedAtom()
        {
            var atomPaths = ParseAtom();
            if (_position >= _pattern.Length)
                return atomPaths;

            var quantifier = _pattern[_position];
            int minimum;
            int maximum;

            switch (quantifier)
            {
                case '?':
                    minimum = 0;
                    maximum = 1;
                    _position++;
                    break;
                case '*':
                    minimum = 0;
                    maximum = MaxRepeat;
                    _position++;
                    break;
                case '+':
                    minimum = 1;
                    maximum = MaxRepeat;
                    _position++;
                    break;
                case '{':
                    (minimum, maximum) = ParseRangeQuantifier();
                    break;
                default:
                    return atomPaths;
            }

            if (_position < _pattern.Length && _pattern[_position] == '?')
                throw Unsupported("Lazy quantifiers are not supported by MaskedField.");

            if (_position < _pattern.Length && _pattern[_position] is '?' or '*' or '+' or '{')
                throw Unsupported($"Stacked quantifiers are not supported at position {_position}.");

            var repeated = new List<List<MaskedFieldMaskToken>>();
            var current = new List<List<MaskedFieldMaskToken>> { new() };

            if (minimum == 0)
                repeated.Add(new List<MaskedFieldMaskToken>());

            for (var count = 1; count <= maximum; count++)
            {
                current = Concatenate(current, atomPaths);
                if (count >= minimum)
                    repeated.AddRange(current.Select(path => new List<MaskedFieldMaskToken>(path)));

                EnsurePathLimit(repeated);
            }

            return repeated;
        }

        private List<List<MaskedFieldMaskToken>> ParseAtom()
        {
            if (_position >= _pattern.Length)
                throw Unsupported("Expected an atom.");

            var character = _pattern[_position];

            if (character == '(')
            {
                _position++;
                _groupDepth++;
                if (_groupDepth > 16)
                    throw Unsupported("Group nesting cannot exceed 16 levels.");
                if (_position < _pattern.Length && _pattern[_position] == '?')
                {
                    if (_position + 1 >= _pattern.Length || _pattern[_position + 1] != ':')
                        throw Unsupported("Only capturing and non-capturing groups are supported.");

                    _position += 2;
                }

                var groupPaths = ParseAlternatives(grouped: true);
                _position++; // closing parenthesis
                _groupDepth--;
                return groupPaths;
            }

            if (character == '[')
                return One(ParseCharacterClass());

            if (character == '\\')
                return One(ParseEscape());

            if (character == '.')
            {
                _position++;
                return One(MaskedFieldMaskToken.Matching(new Regex(@"\A.\z", RegexOptions.CultureInvariant)));
            }

            if (character is '^' or '$')
                throw Unsupported($"Anchors are only supported at the beginning and end of a mask (position {_position}).");

            if (character is ')' or '|' or '?' or '*' or '+' or '{' or '}')
                throw Unsupported($"Unexpected regex operator '{character}' at position {_position}.");

            _position++;
            return One(MaskedFieldMaskToken.Literal(character));
        }

        private MaskedFieldMaskToken ParseEscape()
        {
            var escapePosition = _position;
            _position++;

            if (_position >= _pattern.Length)
                throw Unsupported($"The escape at position {escapePosition} is incomplete.");

            var escaped = _pattern[_position++];
            var matcher = escaped switch
            {
                'd' => new Regex(@"\A\d\z", RegexOptions.CultureInvariant),
                'D' => new Regex(@"\A\D\z", RegexOptions.CultureInvariant),
                'w' => new Regex(@"\A\w\z", RegexOptions.CultureInvariant),
                'W' => new Regex(@"\A\W\z", RegexOptions.CultureInvariant),
                's' => new Regex(@"\A\s\z", RegexOptions.CultureInvariant),
                'S' => new Regex(@"\A\S\z", RegexOptions.CultureInvariant),
                _ => null
            };

            if (matcher is not null)
                return MaskedFieldMaskToken.Matching(matcher);

            if (char.IsLetterOrDigit(escaped))
                throw Unsupported($"Escape '\\{escaped}' is not supported.");

            return MaskedFieldMaskToken.Literal(escaped);
        }

        private MaskedFieldMaskToken ParseCharacterClass()
        {
            var opening = _position++;
            var contentStart = _position;
            var escaped = false;

            while (_position < _pattern.Length)
            {
                var character = _pattern[_position];

                if (!escaped && character == ']')
                    break;

                if (!escaped && character == '\\')
                    escaped = true;
                else
                    escaped = false;

                _position++;
            }

            if (_position >= _pattern.Length)
                throw Unsupported($"Character class at position {opening} is not closed.");

            var content = _pattern[contentStart.._position];
            _position++;

            try
            {
                return MaskedFieldMaskToken.Matching(
                    new Regex($@"\A[{content}]\z", RegexOptions.CultureInvariant));
            }
            catch (ArgumentException exception)
            {
                throw new ArgumentException($"The character class at position {opening} is invalid.", nameof(_pattern), exception);
            }
        }

        private (int Minimum, int Maximum) ParseRangeQuantifier()
        {
            var opening = _position++;
            var closing = _pattern.IndexOf('}', _position);
            if (closing < 0)
                throw Unsupported($"Range quantifier at position {opening} is not closed.");

            var range = _pattern[_position..closing];
            _position = closing + 1;

            var parts = range.Split(',');
            int minimum;
            int maximum;

            if (parts.Length == 1 && int.TryParse(parts[0], out minimum))
            {
                maximum = minimum;
            }
            else if (parts.Length == 2 &&
                     int.TryParse(parts[0], out minimum) &&
                     (string.IsNullOrEmpty(parts[1]) || int.TryParse(parts[1], out _)))
            {
                maximum = string.IsNullOrEmpty(parts[1]) ? MaxRepeat : int.Parse(parts[1]);
            }
            else
            {
                throw Unsupported($"Range quantifier '{{{range}}}' is invalid.");
            }

            if (minimum < 0 || maximum < minimum || maximum > MaxRepeat)
                throw Unsupported($"Range quantifier '{{{range}}}' exceeds the supported 0–{MaxRepeat} repetition limit.");

            return (minimum, maximum);
        }

        private static List<List<MaskedFieldMaskToken>> One(MaskedFieldMaskToken token) =>
            new() { new List<MaskedFieldMaskToken> { token } };

        private static List<List<MaskedFieldMaskToken>> Concatenate(
            IReadOnlyList<List<MaskedFieldMaskToken>> left,
            IReadOnlyList<List<MaskedFieldMaskToken>> right)
        {
            var result = new List<List<MaskedFieldMaskToken>>();

            foreach (var leftPath in left)
            {
                foreach (var rightPath in right)
                {
                    if (leftPath.Count + rightPath.Count > MaxPathLength)
                        throw new ArgumentException($"A mask path exceeds {MaxPathLength} tokens.");

                    var path = new List<MaskedFieldMaskToken>(leftPath.Count + rightPath.Count);
                    path.AddRange(leftPath);
                    path.AddRange(rightPath);
                    result.Add(path);

                    EnsurePathLimit(result);
                }
            }

            return result;
        }

        private static void EnsurePathLimit(IReadOnlyCollection<List<MaskedFieldMaskToken>> paths)
        {
            if (paths.Count > MaxPaths)
                throw new ArgumentException($"A mask expands to more than {MaxPaths} paths.");
        }

        private static ArgumentException Unsupported(string message) =>
            new($"Unsupported MaskedField mask expression: {message}");
    }
}

internal sealed class MaskedFieldMaskToken
{
    private readonly Regex? _matcher;

    private MaskedFieldMaskToken(char? literal, Regex? matcher)
    {
        LiteralCharacter = literal;
        _matcher = matcher;
    }

    public char? LiteralCharacter { get; }

    public bool IsLiteral => LiteralCharacter.HasValue;

    public bool Matches(char value) =>
        LiteralCharacter is char literal
            ? value == literal
            : _matcher?.IsMatch(value.ToString()) == true;

    public static MaskedFieldMaskToken Literal(char value) => new(value, null);

    public static MaskedFieldMaskToken Matching(Regex matcher) => new(null, matcher);
}
