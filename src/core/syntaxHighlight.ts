// Lightweight lexical highlighting for tutorial examples; not a C# semantic compiler.
export type SyntaxKind = "plain" | "keyword" | "type" | "local" | "member" | "method" | "string" | "comment" | "number" | "directive";

export interface SyntaxToken {
    text: string;
    kind: SyntaxKind;
}

const keywords = new Set(
    ("abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get global goto if implicit in init int interface internal is lock long namespace new not null object operator or out override params partial private protected public readonly record ref required return sbyte scoped sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unmanaged unsafe ushort using var virtual void volatile when where while with yield allows and").split(" "),
);

// Match complete comments and common literal forms before identifiers.
const pattern = /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|\$\$*"{3,}[\s\S]*?"{3,}|"{3,}[\s\S]*?"{3,}|(?:\$@|@\$|@)"(?:[^"]|"")*"|\$?"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|#[a-zA-Z]+[^\r\n]*|(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)[uUlLfFdDmM]*|@?[\p{L}_][\p{L}\p{N}_]*|\s+|./gu;

export function highlightCSharp(source: string): SyntaxToken[] {
    const parts = [...source.matchAll(pattern)].map((match) => match[0]);
    const significant = parts.map((part, i) => ({ part, i })).filter(({ part }) => !/^\s+$/.test(part));
    const types = new Set<string>(["System", "Console", "Math", "String", "Object", "Array", "Task", "ValueTask", "Span", "ReadOnlySpan", "Memory", "ReadOnlyMemory", "List", "Dictionary", "HashSet", "ValueTuple", "Tuple", "EqualityComparer", "Enumerable", "Marshal", "Unsafe", "HashCode"]);
    const members = new Set<string>();
    const methods = new Set<string>();
    const locals = new Set<string>();
    const identifier = /^@?[\p{L}_][\p{L}\p{N}_]*$/u;

    for (let j = 0; j < significant.length; j++) {
        const word = significant[j].part;
        const prev = significant[j - 1]?.part ?? "";
        const next = significant[j + 1]?.part ?? "";
        if (!identifier.test(word) || keywords.has(word)) continue;
        if (["class", "struct", "interface", "enum", "record", "new"].includes(prev)) types.add(word);
        if (next === "(" && !types.has(word)) methods.add(word);
        if (/^[A-Z]/.test(word) && ["{", "=>", ";", "="].includes(next) && (types.has(prev) || keywords.has(prev))) members.add(word);
        if (/^[a-z_]/.test(word) && (types.has(prev) || keywords.has(prev)) && [",", ";", "=", ")", "in"].includes(next)) locals.add(word);
    }

    const neighbors = new Map(significant.map(({ i }, j) => [i, { prev: significant[j - 1]?.part ?? "", next: significant[j + 1]?.part ?? "" }]));
    return parts.map((text, i) => {
        const { prev, next } = neighbors.get(i) ?? { prev: "", next: "" };
        let kind: SyntaxKind = "plain";
        if (text.startsWith("//") || text.startsWith("/*")) kind = "comment";
        else if (/^(?:[$@]*"|')/.test(text)) kind = "string";
        else if (text.startsWith("#")) kind = "directive";
        else if (/^\d/.test(text)) kind = "number";
        else if (keywords.has(text)) kind = "keyword";
        else if (identifier.test(text)) {
            if (types.has(text)) kind = "type";
            else if (next === "(" || methods.has(text)) kind = "method";
            else if (prev === "." || members.has(text)) kind = "member";
            else if (locals.has(text)) kind = "local";
            else if (/^[A-Z]/.test(text) && ["<", "[", "?"].includes(next)) kind = "type";
        }
        return { text, kind };
    });
}
