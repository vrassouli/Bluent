using Bluent.UI.Components;

namespace RegexSampleGeneratorTest;

public sealed class MaskedFieldValuePipelineTests
{
    [TestCase("09123456789", "0912-345-6789")]
    [TestCase("0912", "0912-")]
    [TestCase("0912345", "0912-345-")]
    [TestCase("0", "09")]
    public void Formats_phone_prefix_and_inserts_literals(string input, string expected)
    {
        var mask = MaskedFieldMask.Parse(@"^09\d{2}-\d{3}-\d{4}$");
        var result = MaskedFieldValuePipeline.Format(input, mask);
        Assert.Multiple(() => { Assert.That(result.IsValid, Is.True); Assert.That(result.Value, Is.EqualTo(expected)); });
    }

    [Test]
    public void Does_not_accept_non_matching_editable_characters()
    {
        var mask = MaskedFieldMask.Parse(@"^\d{3}-\d{2}$");
        var result = MaskedFieldValuePipeline.Format("12a", mask);
        Assert.That(result.IsValid, Is.False);
        Assert.That(result.Value, Is.EqualTo("12a"));
    }

    [TestCase("AB-12")]
    [TestCase("CD-34")]
    public void Expands_alternation_groups(string input)
    {
        var mask = MaskedFieldMask.Parse(@"^(?:AB|CD)-\d{2}$");
        var result = MaskedFieldValuePipeline.Format(input, mask);
        Assert.That(result.IsValid, Is.True);
        Assert.That(result.Value, Is.EqualTo(input));
    }

    [TestCase("-1.02:03")]
    [TestCase("12:03")]
    [TestCase("1234567890.12:59")]
    public void Supports_optional_duration_group_and_ranges(string input)
    {
        var mask = MaskedFieldMask.Parse(@"^-?(?:\d{1,10}\.)?\d{1,2}:\d{1,2}$");
        var result = MaskedFieldValuePipeline.Format(input, mask);
        Assert.That(result.IsValid, Is.True);
        Assert.That(result.Value, Is.EqualTo(input));
    }

    [TestCase("A", true)]
    [TestCase("7", false)]
    public void Supports_negative_digit_escape(string input, bool expected)
    {
        Assert.That(MaskedFieldValuePipeline.Format(input, MaskedFieldMask.Parse(@"^\D$")).IsValid, Is.EqualTo(expected));
    }

    [TestCase("-", true)]
    [TestCase("_", false)]
    public void Supports_negative_word_escape(string input, bool expected)
    {
        Assert.That(MaskedFieldValuePipeline.Format(input, MaskedFieldMask.Parse(@"^\W$")).IsValid, Is.EqualTo(expected));
    }

    [TestCase(" ", false)]
    [TestCase("A", true)]
    public void Supports_negative_whitespace_escape(string input, bool expected)
    {
        Assert.That(MaskedFieldValuePipeline.Format(input, MaskedFieldMask.Parse(@"^\S$")).IsValid, Is.EqualTo(expected));
    }

    [Test]
    public void Supports_character_classes_and_escaped_literals()
    {
        var result = MaskedFieldValuePipeline.Format("1234B", MaskedFieldMask.Parse(@"^\d{2}\-\d{2}[A-Z]$"));
        Assert.That(result.IsValid, Is.True);
        Assert.That(result.Value, Is.EqualTo("12-34B"));
    }

    [Test]
    public void Maps_selection_after_inserted_literals_using_utf16_offsets()
    {
        var result = MaskedFieldValuePipeline.Format("123", MaskedFieldMask.Parse(@"^\d{2}-\d{2}$"));
        Assert.Multiple(() => { Assert.That(result.Value, Is.EqualTo("12-3")); Assert.That(result.MapSelection(2), Is.EqualTo(3)); Assert.That(result.MapSelection(3), Is.EqualTo(4)); });
    }

    [TestCase(@"^(?=abc)abc$")]
    [TestCase(@"^\d{1,100}$")]
    [TestCase(@"^\p{L}+$")]
    public void Rejects_unsupported_or_excessive_mask_expressions(string pattern)
    {
        Assert.Throws<ArgumentException>(() => MaskedFieldMask.Parse(pattern));
    }

    [Test]
    public void Rejects_invalid_regular_expression()
    {
        Assert.Throws<ArgumentException>(() => MaskedFieldMask.Parse(@"^[a-$"));
    }

    [TestCase(@"^\x41$")]
    [TestCase(@"^\p{L}$")]
    public void Rejects_unknown_alphanumeric_escapes(string pattern)
    {
        Assert.Throws<ArgumentException>(() => MaskedFieldMask.Parse(pattern));
    }

    [Test]
    public void Rejects_masks_that_exceed_the_input_length_limit()
    {
        var pattern = "^" + new string('a', 513) + "$";
        Assert.Throws<ArgumentException>(() => MaskedFieldMask.Parse(pattern));
    }

    [Test]
    public void Rejects_excessively_nested_groups()
    {
        var pattern = "^" + new string('(', 17) + @"\d" + new string(')', 17) + "$";
        Assert.Throws<ArgumentException>(() => MaskedFieldMask.Parse(pattern));
    }

    [Test]
    public void Reformats_after_a_separator_moves_before_its_expected_slot()
    {
        var result = MaskedFieldValuePipeline.Format(
            "097345-6789",
            MaskedFieldMask.Parse(@"^09\d{2}-\d{3}-\d{4}$"));

        Assert.That(result.IsValid, Is.True);
        Assert.That(result.Value, Is.EqualTo("0973-456-789"));
    }
}
