import { highlightCSharp } from "../src/core/syntaxHighlight";

test("highlighting preserves every character of source", () => {
    const source = 'public int X { get; }\r\n// comment\nConsole.WriteLine("hello");\n\t/* end */';
    expect(highlightCSharp(source).map((token) => token.text).join("")).toBe(source);
});

test("recognizes the editor palette token categories", () => {
    const tokens = highlightCSharp('class Coordinate { public int X { get; } void Print() { var value = X; Console.WriteLine("hello"); } }');
    const kind = (text: string) => tokens.find((token) => token.text === text)?.kind;
    expect(kind("class")).toBe("keyword");
    expect(kind("Coordinate")).toBe("type");
    expect(kind("X")).toBe("member");
    expect(kind("Print")).toBe("method");
    expect(kind("value")).toBe("local");
    expect(kind('"hello"')).toBe("string");
});

test("strings and comments do not highlight embedded keywords", () => {
    const tokens = highlightCSharp('// public\n@"class ""name"""\n/* struct */');
    expect(tokens.filter((token) => token.kind !== "plain").map((token) => token.kind)).toEqual([
        "comment", "string", "comment",
    ]);
});
